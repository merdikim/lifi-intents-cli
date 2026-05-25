import { type Command, Option } from 'commander';
import { DEFAULTS } from '../core/constants.js';
import { handleError } from '../core/errors.js';
import { getChains } from '../core/getChains.js';
import { promptIfMissing, selectIfMissing } from '../core/prompt-if-missing.js';
import { requestIntentQuote } from '../intent/quote.js';
import { resolveAddress } from '../intent/address.js';
import { createIntentPayload } from '../intent/payload.js';
import type { IntentCommandOptions } from '../types.js';
import type { SupportedChain } from '../core/getChains.js';

async function fetchChainsWithLoader(options: IntentCommandOptions): Promise<SupportedChain[]> {
  const frames = ['|', '/', '-', '\\'];
  let frame = 0;

  process.stderr.write('Fetching chains... ');
  const timer = setInterval(() => {
    process.stderr.write(`\rFetching chains... ${frames[frame]}`);
    frame = (frame + 1) % frames.length;
  }, 80);

  try {
    return await getChains(options);
  } finally {
    clearInterval(timer);
    process.stderr.write('\rFetching chains... done\n');
  }
}

async function promptForMissingOptions(options: IntentCommandOptions): Promise<IntentCommandOptions> {
  const chains = options.chain ? [] : await fetchChainsWithLoader(options);

  return {
    ...options,
    chain: await selectIfMissing(
      options.chain,
      '--chain',
      chains.map((chain) => ({
        name: `${chain.name}`,
        value: chain.chainId,
        //description: chain.chainType,
      })),
    ),
    token: await promptIfMissing(options.token, '--token'),
    amount: await promptIfMissing(options.amount, '--amount'),
    privateKey: await promptIfMissing(options.privateKey ?? process.env.PRIVATE_KEY, '--private-key'),
  };
}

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
        const promptedOptions = await promptForMissingOptions(options);
        const address = await resolveAddress(promptedOptions);
        const payload = createIntentPayload(address, promptedOptions);
        const { quotes } = await requestIntentQuote(payload, promptedOptions);
        if(!quotes || quotes.length == 0) {
          throw new Error('No quote found. Try a different pair or try again later')
        } 
        console.log(quotes[0].preview)
      } catch (error) {
        handleError(error);
      }
    });
}
