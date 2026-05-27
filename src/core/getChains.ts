import { DEFAULTS, EXIT_CODES } from './constants.js';
import { CliError } from './errors.js';
import type { IntentCommandOptions } from '../types.js';

export interface SupportedChain {
  id: number;
  chainId: string;
  name: string;
  chainType: string;
  isActive?: boolean;
}

export async function getChains(options: Pick<IntentCommandOptions, 'testnet'>): Promise<SupportedChain[]> {
  const apiUrl = options.testnet ? DEFAULTS.testnetApiUrl : DEFAULTS.apiUrl;

  try {
    const response = await fetch(`${apiUrl}/chains/supported`);
    const chains = await response.json();

    if (!response.ok) {
      throw new CliError('LI.FI chains API error', EXIT_CODES.apiError);
    }

    if (!Array.isArray(chains)) {
      throw new CliError('Unexpected LI.FI Intent chains API response', EXIT_CODES.apiError);
    }

    return chains;
  } catch (error) {
    if (error instanceof CliError) throw error;

    throw new CliError(
      'Network error while fetching supported chains',
      EXIT_CODES.networkError,
      error instanceof Error ? error.message : undefined,
    );
  }
}
