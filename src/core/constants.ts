import type { SwapType } from '../types.js';

export const INTENT_DEFAULTS = {
  originChainId: 8453,
  destinationChainId: 42161,
  usdcBase: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
  usdcArbitrum: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
  inputSettlerEscrow: '0x000025c3226C00B2Cdc200005a1600509f4e00C0',
  polymerOracle: '0x0000003E06000007A224AeE90052fA6bb46d43C9',
  outputSettler: '0x0000000000eC36B683C2E6AC89e9A75989C22a2e',
  usdcDecimals: 6,
} as const;

export const DEFAULTS: {
  apiUrl: string;
  rpcUrl: string;
  testnetApiUrl: string;
  swapType: SwapType;
} = {
  testnetApiUrl: 'https://order-dev.li.fi',
  apiUrl: 'https://order.li.fi',
  rpcUrl: 'https://mainnet.base.org',
  swapType: 'exact-input',
};

export const EXIT_CODES = {
  general: 1,
  invalidArgs: 2,
  apiError: 4,
  networkError: 5,
} as const;
