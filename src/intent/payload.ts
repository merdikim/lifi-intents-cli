import { EXIT_CODES } from '../core/constants.js';
import { CliError } from '../core/errors.js';
import type { IntentCommandOptions, IntentQuotePayload } from './types.js';

function requireOption(value: string | undefined, label: string): string {
  if (!value) {
    throw new CliError(`Missing ${label}`, EXIT_CODES.invalidArgs);
  }

  return value;
}

export function createIntentPayload(address: string, options: IntentCommandOptions): IntentQuotePayload {
  return {
    user: address,
    chain: requireOption(options.chain, '--chain'),
    token: requireOption(options.token, '--token'),
    amount: requireOption(options.amount, '--amount'),
    receiver: options.receiver ?? address,
    swapType: options.swapType
  };
}
