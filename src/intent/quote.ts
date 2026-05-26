import { ethers } from 'ethers';
import { DEFAULTS, EXIT_CODES, INTENT_DEFAULTS } from '../core/constants.js';
import { CliError } from '../core/errors.js';
import { getInteropAddress } from '../core/interop-address.js';
import type { IntentCommandOptions, IntentQuotePayload, IntentQuoteResponse } from '../types.js';

export async function requestIntentQuote(
  payload: IntentQuotePayload,
  options: Pick<IntentCommandOptions, 'testnet'>,
): Promise<IntentQuoteResponse> {
  const apiUrl = options.testnet ? DEFAULTS.testnetApiUrl : DEFAULTS.apiUrl;
  const inputAsset = getInteropAddress(INTENT_DEFAULTS.usdcBase, String(INTENT_DEFAULTS.originChainId));
  const outputAsset = getInteropAddress(INTENT_DEFAULTS.usdcArbitrum, String(INTENT_DEFAULTS.destinationChainId));
  const inputAmount = ethers.parseUnits(payload.amount, INTENT_DEFAULTS.usdcDecimals).toString();

  try {
    const response = await fetch(`${apiUrl}/quote/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user: payload.user,
        intent: {
          intentType: 'oif-swap',
          inputs: [
            {
              user: payload.user,
              asset: inputAsset,
              amount: inputAmount,
            },
          ],
          outputs: [
            {
              receiver: payload.receiver,
              asset: outputAsset,
              amount: null,
            },
          ],
          swapType: payload.swapType,
        },
        supportedTypes: ['oif-escrow-v0'],
      }),
    });

    const body = await response.json();

    if (!response.ok) {
      throw new CliError('LI.FI intent API error', EXIT_CODES.apiError);
    }

    return body;

  } catch (error) {
    throw new CliError(
      'Network error while requesting an intent quote',
      EXIT_CODES.networkError,
      error instanceof Error ? error.message : undefined,
    );
  }
}
