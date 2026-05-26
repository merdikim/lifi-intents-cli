import { ethers } from 'ethers';
import { DEFAULTS, EXIT_CODES, INTENT_DEFAULTS } from '../core/constants.js';
import { CliError } from '../core/errors.js';
import type { IntentCommandOptions, IntentQuote, IntentQuotePayload, OrderStatusResponse } from '../types.js';

const ERC20_ABI = [
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
];

const ESCROW_ABI = [
  'function open(bytes calldata order) external',
  'event Open(bytes32 indexed orderId, bytes order)',
];

const STANDARD_ORDER_TYPE =
  'tuple(address user, uint256 nonce, uint256 originChainId, uint32 expires, uint32 fillDeadline, address inputOracle, uint256[2][] inputs, tuple(bytes32 oracle, bytes32 settler, uint256 chainId, bytes32 token, uint256 amount, bytes32 recipient, bytes call, bytes context)[] outputs)';

export interface ExecuteIntentQuoteResult {
  approvalTxHash?: string;
  openTxHash: string;
  orderId?: string;
}

function getPrivateKey(options: Pick<IntentCommandOptions, 'privateKey'>): string {
  const privateKey = options.privateKey ?? process.env.PRIVATE_KEY;
  if (!privateKey) {
    throw new CliError(
      'Missing private key',
      EXIT_CODES.invalidArgs,
      'Pass --private-key or set PRIVATE_KEY in .env.',
    );
  }

  return privateKey;
}

function getQuoteOutputAmount(quote: IntentQuote): bigint {
  const outputAmount = quote.preview?.outputs?.[0]?.amount;
  if (!outputAmount) {
    throw new CliError('Quote is missing an output amount', EXIT_CODES.apiError);
  }

  return BigInt(outputAmount);
}

function getRawAddressFromInteropAddress(address: string): string {
  return ethers.getAddress(`0x${address.slice(-40)}`);
}

function getOrderId(receipt: ethers.TransactionReceipt): string | undefined {
  const escrowInterface = new ethers.Interface(ESCROW_ABI);

  for (const log of receipt.logs) {
    if (log.address.toLowerCase() !== INTENT_DEFAULTS.inputSettlerEscrow.toLowerCase()) continue;

    try {
      const parsedLog = escrowInterface.parseLog(log);
      if (parsedLog?.name === 'Open') {
        return parsedLog.args.orderId as string;
      }
    } catch {
      // Ignore logs from the escrow contract that are not the Open event.
    }
  }

  return undefined;
}

export async function executeIntentQuote(
  payload: IntentQuotePayload,
  quote: IntentQuote,
  options: Pick<IntentCommandOptions, 'privateKey' | 'rpcUrl'>,
): Promise<ExecuteIntentQuoteResult> {
  try {
    const provider = new ethers.JsonRpcProvider(options.rpcUrl ?? DEFAULTS.rpcUrl);
    const signer = new ethers.Wallet(getPrivateKey(options), provider);
    const userAddress = await signer.getAddress();
    const inputAmount = ethers.parseUnits(payload.amount, INTENT_DEFAULTS.usdcDecimals);
    const outputAmount = getQuoteOutputAmount(quote);

    const erc20 = new ethers.Contract(INTENT_DEFAULTS.usdcBase, ERC20_ABI, signer);
    const currentAllowance = await erc20.allowance(userAddress, INTENT_DEFAULTS.inputSettlerEscrow);
    let approvalTxHash: string | undefined;

    if (currentAllowance < inputAmount) {
      const approvalTx = await erc20.approve(INTENT_DEFAULTS.inputSettlerEscrow, inputAmount);
      const approvalReceipt = await approvalTx.wait();
      approvalTxHash = approvalReceipt?.hash ?? approvalTx.hash;
    }

    const now = Math.floor(Date.now() / 1000);
    const order = {
      user: userAddress,
      nonce: BigInt(Date.now()),
      originChainId: BigInt(INTENT_DEFAULTS.originChainId),
      expires: now + 3600,
      fillDeadline: now + 1800,
      inputOracle: INTENT_DEFAULTS.polymerOracle,
      inputs: [[BigInt(INTENT_DEFAULTS.usdcBase), inputAmount] as [bigint, bigint]],
      outputs: [
        {
          oracle: ethers.zeroPadValue(INTENT_DEFAULTS.polymerOracle, 32),
          settler: ethers.zeroPadValue(INTENT_DEFAULTS.outputSettler, 32),
          chainId: BigInt(INTENT_DEFAULTS.destinationChainId),
          token: ethers.zeroPadValue(INTENT_DEFAULTS.usdcArbitrum, 32),
          amount: outputAmount,
          recipient: ethers.zeroPadValue(getRawAddressFromInteropAddress(payload.receiver), 32),
          call: '0x',
          context: '0x',
        },
      ],
    };

    const encodedOrder = ethers.AbiCoder.defaultAbiCoder().encode([STANDARD_ORDER_TYPE], [order]);
    const escrow = new ethers.Contract(INTENT_DEFAULTS.inputSettlerEscrow, ESCROW_ABI, signer);
    const openTx = await escrow.open(encodedOrder);
    const openReceipt = await openTx.wait();

    if (!openReceipt) {
      throw new CliError('Order open transaction did not return a receipt', EXIT_CODES.general);
    }

    return {
      approvalTxHash,
      openTxHash: openReceipt.hash,
      orderId: getOrderId(openReceipt),
    };
  } catch (error) {
    if (error instanceof CliError) throw error;

    throw new CliError(
      'Failed to execute intent quote',
      EXIT_CODES.general,
      error instanceof Error ? error.message : undefined,
    );
  }
}

export async function trackIntentOrder(
  orderId: string,
  options: Pick<IntentCommandOptions, 'testnet'>,
): Promise<string> {
  const apiUrl = options.testnet ? DEFAULTS.testnetApiUrl : DEFAULTS.apiUrl;
  let status = 'Unknown';

  do {
    const response = await fetch(`${apiUrl}/orders/status?onChainOrderId=${orderId}`);
    const body = (await response.json()) as OrderStatusResponse;

    if (!response.ok) {
      throw new CliError('LI.FI order status API error', EXIT_CODES.apiError);
    }

    status = body.meta?.orderStatus ?? status;
    console.log(`Status: ${status}`);

    if (status !== 'Settled' && status !== 'Expired') {
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  } while (status !== 'Settled' && status !== 'Expired');

  return status;
}
