import { type Command, Option } from 'commander';
import { DEFAULTS } from '../core/constants.js';
import { handleError } from '../core/errors.js';
import { requestIntentQuote } from '../intent/api.js';
import { resolveAddress } from '../intent/address.js';
import { createIntentPayload } from '../intent/payload.js';
import type { IntentCommandOptions } from '../intent/types.js';

export function registerIntentCommand(program: Command): void {
  program
    .command('intent')
    .description('Request a LI.FI intent quote')
    .option('--chain <chain>', 'Destination chain')
    .option('--token <token>', 'Destination token')
    .option('--amount <amount>', 'Input amount')
    .option('--receiver <receiver>', 'The address that will receive the tokens(Defaults to your private key address)')
    .option('--private-key <privateKey>', 'Private key used to execute actions')
    .option('--rpc-url <url>', 'RPC URL to be used')
    .option('--testnet', 'Use the testnet intent API')
    .addOption(new Option('--swap-type <type>', 'Swap type').choices(['exact-input', 'exact-output']).default(DEFAULTS.swapType))
    .addHelpText(
      'after',
      `
        Examples:
          $ lifi intent --chain base --token USDC --amount 2500000
          $ PRIVATE_KEY=0x... lifi intent
      `,
    )
    .action(async (options: IntentCommandOptions, command: Command) => {
      try {
        const address = await resolveAddress(options);
        const payload = createIntentPayload(address, options);
        const { quotes } = await requestIntentQuote(payload, options);
        console.log(quotes)
      } catch (error) {
        handleError(error);
      }
    });
}
