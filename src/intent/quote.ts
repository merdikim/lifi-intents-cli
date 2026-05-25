import { DEFAULTS, EXIT_CODES } from '../core/constants.js';
import { CliError } from '../core/errors.js';
import { getInteropAddress } from '../core/interop-address.js';
import type { IntentCommandOptions, IntentQuotePayload, IntentQuoteResponse } from '../types.js';

export async function requestIntentQuote(
  payload: IntentQuotePayload,
  options: Pick<IntentCommandOptions, 'testnet'>,
): Promise<IntentQuoteResponse> {
  const apiUrl = options.testnet ? DEFAULTS.testnetApiUrl : DEFAULTS.apiUrl;
  const inputAsset = getInteropAddress('')
  const outputAsset = getInteropAddress('')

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
              asset: '0x0001000002210514833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
              amount: String(Number(payload.amount) * 10**6),
            },
          ],
          outputs: [
            {
              receiver: payload.user,
              asset: '0x0001000002A4B114af88d065e77c8cC2239327C5EDb3A432268e5831',
              amount: null,
            },
          ],
          swapType: 'exact-output',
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
