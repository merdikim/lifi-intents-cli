export type SwapType = 'exact-input' | 'exact-output';

export interface IntentCommandOptions {
  chain?: string;
  token?: string;
  amount?: string;
  receiver?: string;
  privateKey?: string;
  rpcUrl?: string;
  testnet?: boolean;
  swapType: SwapType;
}

export interface IntentQuotePayload {
  user: string;
  chain: string;
  token: string;
  amount: string;
  receiver: string;
  swapType: SwapType;
}

export interface IntentQuoteResponse {
  quotes?: Array<{
    id?: string;
    type?: string;
    preview?: {
      outputs?: Array<{
        amount?: string;
      }>;
    };
  }>;
  message?: string;
  error?: string;
  raw?: string;
}
