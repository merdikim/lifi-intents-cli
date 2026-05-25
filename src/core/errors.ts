import { EXIT_CODES } from './constants.js';

export class CliError extends Error {
  public readonly exitCode: number;
  public readonly hint?: string;

  constructor(message: string, exitCode: number = EXIT_CODES.general, hint?: string) {
    super(message);
    this.name = 'CliError';
    this.exitCode = exitCode;
    this.hint = hint;
  }
}

export function handleError(error: unknown): never {
  if (error instanceof CliError) {
    console.error(`Error: ${error.message}`);
    if (error.hint) console.error(`\n${error.hint}`);
    process.exit(error.exitCode);
  }

  console.error(`Error: ${error instanceof Error ? error.message : 'Unexpected failure'}`);
  if (process.env.LIFI_VERBOSE === '1' && error instanceof Error && error.stack) {
    console.error(`\n${error.stack}`);
  }
  process.exit(EXIT_CODES.general);
}
