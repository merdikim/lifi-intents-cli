import { ethers } from 'ethers';
import { DEFAULTS, EXIT_CODES } from '../core/constants.js';
import { CliError } from '../core/errors.js';
import type { IntentCommandOptions } from '../types.js';
import { getInteropAddress } from '../core/interop-address.js';

export async function resolveAddress(options: Pick<IntentCommandOptions, 'privateKey' | 'rpcUrl'>): Promise<string> {
  const privateKey = options.privateKey ?? process.env.PRIVATE_KEY;
  if (!privateKey) {
    throw new CliError(
      'Missing private key',
      EXIT_CODES.invalidArgs,
      'Pass --private-key or set PRIVATE_KEY in .env.',
    );
  }

  try {
    const provider = new ethers.JsonRpcProvider(options.rpcUrl ?? DEFAULTS.rpcUrl);
    const signer = new ethers.Wallet(privateKey, provider);
    const address = await signer.getAddress();
    const interopAddress = getInteropAddress(address)
    return interopAddress
  } catch (error) {
    throw new CliError(
      'Could not derive an address from the private key',
      EXIT_CODES.invalidArgs,
      error instanceof Error ? error.message : undefined,
    );
  }
}
