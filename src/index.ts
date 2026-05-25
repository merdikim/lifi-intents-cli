#!/usr/bin/env node

import { config } from 'dotenv';
import { handleError } from './core/errors.js';
import { createProgram } from './program.js';

config({ quiet: true });

createProgram().parseAsync(process.argv).catch(handleError);
