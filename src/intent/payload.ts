import { EXIT_CODES } from '../core/constants.js';
import { CliError } from '../core/errors.js';
import type { IntentCommandOptions, IntentQuotePayload } from '../types.js';

function requireOption(value: string | undefined, label: string): string {
  if (!value) {
    throw new CliError(`Missing ${label}`, EXIT_CODES.invalidArgs);
  }

  return value;
}

function requirePositiveNumber(value: string | undefined, label: string): string {
  const requiredValue = requireOption(value, label);
  const parsedValue = Number(requiredValue);

  if (requiredValue.trim() === '' || !Number.isFinite(parsedValue) || parsedValue <= 0) {
    throw new CliError(`${label} must be a number greater than 0`, EXIT_CODES.invalidArgs);
  }

  return requiredValue;
}

export function createIntentPayload(address: string, options: IntentCommandOptions): IntentQuotePayload {
  return {
    user: address,
    chain: requireOption(options.chain, '--chain'),
    token: requireOption(options.token, '--token'),
    amount: requirePositiveNumber(options.amount, '--amount'),
    receiver: options.receiver ?? address,
    swapType: options.swapType
  };
}
