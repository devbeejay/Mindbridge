import { deviceStore } from '@/services/storage/keyValueStore';

import { createMockAccountService } from './mockAccountService';
import type { AccountService } from './types';

/** Swap point: replace the mock with the backend client. */
export const accountService: AccountService = createMockAccountService(deviceStore);

export * from './types';
export { createMockAccountService } from './mockAccountService';
export { buildExport, exportFileName, summarizeExport, type DataExport, type ExportSummary } from './dataExport';
