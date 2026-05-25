import type { SwapType } from '../intent/types.js';

export const DEFAULTS: {
  apiUrl: string;
  rpcUrl: string;
  testnetApiUrl: string;
  swapType: SwapType;
} = {
  testnetApiUrl: 'https://order-dev.li.fi',
  apiUrl: 'https://order-dev.li.fi',
  rpcUrl: 'https://sepolia.base.org',
  swapType: 'exact-input',
};

export const EXIT_CODES = {
  general: 1,
  invalidArgs: 2,
  apiError: 4,
  networkError: 5,
} as const;
