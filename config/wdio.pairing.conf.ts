import { resolve } from 'node:path';
import { capabilitiesFor, common, HEAD_UNIT, PHONE } from './shared.js';

export const config: any = {
  ...common,
  specs: ['../features/pairing.feature'],
  capabilities: {
    headUnit: { capabilities: capabilitiesFor(HEAD_UNIT, 8200) },
    phone: { capabilities: capabilitiesFor(PHONE, 8201) },
  },
  cucumberOpts: { require: [resolve('src/steps/hooks.ts'), resolve('src/steps/pairing.steps.ts')], timeout: 180000 },
};
