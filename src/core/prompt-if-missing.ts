import { EXIT_CODES } from "./constants.js";
import { CliError } from "./errors.js";
import { confirm, input, select } from "@inquirer/prompts";

interface SelectChoice {
  name: string;
  value: string;
  description?: string;
}

export async function promptIfMissing(value: string | undefined, label: string): Promise<string> {
  if (value) return value;
  if (process.env["LIFI_NO_INPUT"] === "1") {
    throw new CliError(
      `Missing required option: ${label}`,
      EXIT_CODES.invalidArgs,
      "Pass all required flags when using --no-input",
    );
  }
  return input({ message: `${label}:` });
}

export async function selectIfMissing(
  value: string | undefined,
  label: string,
  choices: SelectChoice[],
): Promise<string> {
  if (value) return value;
  if (choices.length === 0) {
    throw new CliError(
      `No choices available for ${label}`,
      EXIT_CODES.apiError,
      'Try again later or pass a value manually.',
    );
  }
  if (process.env["LIFI_NO_INPUT"] === "1") {
    throw new CliError(
      `Missing required option: ${label}`,
      EXIT_CODES.invalidArgs,
      "Pass all required flags when using --no-input",
    );
  }
  return select({ message: `${label}:`, choices });
}

export async function confirmAction(message: string): Promise<boolean> {
  if (process.env["LIFI_NO_INPUT"] === "1") {
    return false;
  }

  return confirm({ message, default: false });
}
