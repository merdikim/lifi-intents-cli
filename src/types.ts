export type SwapType = 'exact-input' | 'exact-output';

export interface IntentCommandOptions {
  chain?: string;
  token?: string;
  amount?: string;
  receiver?: string;
  privateKey?: string;
  rpcUrl?: string;
  testnet?: boolean;
  wait?: boolean;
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

export interface IntentQuote {
  id?: string;
  type?: string;
  preview?: {
    outputs?: Array<{
      amount?: string;
    }>;
  };
}

export interface IntentQuoteResponse {
  quotes?: IntentQuote[];
  message?: string;
  error?: string;
  raw?: string;
}

export interface OrderStatusResponse {
  meta?: {
    orderStatus?: string;
  };
}
