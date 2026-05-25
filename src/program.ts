import { Command } from 'commander';
import { registerIntentCommand } from './commands/intent.js';

export function createProgram(): Command {
  const program = new Command();

  program
    .name('lifi')
    .description('LI.FI intents CLI')
    .version('1.0.0')
    .option('--verbose', 'Show verbose errors')

  program.hook('preAction', (command: Command) => {
    const opts = command.opts();
    if (opts.verbose) process.env.LIFI_VERBOSE = '1';
  });

  registerIntentCommand(program);

  return program;
}
