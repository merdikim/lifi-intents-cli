import type { IntentQuoteResponse } from '../intent/types.js';

export function formatJson(data: unknown): string {
  return JSON.stringify(data, null, 2);
}

export function firstQuoteSummary(data: IntentQuoteResponse): string[] {
  const quote = data?.quotes?.[0];
  if (!quote) {
    return ['No quotes returned.'];
  }

  const lines = ['Intent quote received'];
  const output = quote.preview?.outputs?.[0];
  if (output?.amount) lines.push(`Output amount: ${output.amount}`);
  if (quote.type) lines.push(`Type: ${quote.type}`);
  if (quote.id) lines.push(`Quote ID: ${quote.id}`);
  lines.push('');
  lines.push('Use --json to inspect the full quote payload.');

  return lines;
}
