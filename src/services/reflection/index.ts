import { createTemplateReflectionGenerator } from './templateReflection';

export * from './types';
export { createTemplateReflectionGenerator, MIN_ENTRIES } from './templateReflection';

/**
 * Swap point: the weekly reflection. A fixed template for now. On-device
 * model vs Claude API is an open decision (PRD v1.2 section 10).
 */
export const reflectionGenerator = createTemplateReflectionGenerator();
