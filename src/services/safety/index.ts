import { createKeywordRiskDetector } from './keywordRiskDetector';

export * from './types';
export { createKeywordRiskDetector } from './keywordRiskDetector';

/** Swap point: the journal's risk detector. A local keyword check for now. */
export const riskDetector = createKeywordRiskDetector();
