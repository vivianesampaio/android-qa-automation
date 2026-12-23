import { resolve } from 'node:path';
import { capabilitiesFor, common, HEAD_UNIT } from './shared.js';

export const config: WebdriverIO.Config = {
  ...common,
  specs: ['../features/wifi.feature', '../features/stability.feature'],
  capabilities: [capabilitiesFor(HEAD_UNIT, 8200)],
  cucumberOpts: {
    require: [resolve('src/steps/hooks.ts'), resolve('src/steps/wifi.steps.ts'), resolve('src/steps/stability.steps.ts')],
    timeout: 60 * 60 * 1000, // long soak runs
  },
};
