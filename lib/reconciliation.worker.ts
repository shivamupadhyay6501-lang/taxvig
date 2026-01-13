/**
 * Web Worker for High-Performance Reconciliation
 * Runs reconciliation in background thread to prevent UI freezing
 */

import { TallyInvoice, GSTR2BInvoice, ReconciliationResult, ReconciliationSummary } from '@/types';
import { ReconciliationSettings } from '@/types/reconciliation-settings';
import { reconcileInvoicesV2, ReconciliationProgress } from './reconciliation-engine-v2';

export interface WorkerMessage {
  type: 'start' | 'cancel';
  payload?: {
    tallyData: TallyInvoice[];
    govtData: GSTR2BInvoice[];
    settings: ReconciliationSettings;
  };
}

export interface WorkerResponse {
  type: 'progress' | 'complete' | 'error';
  payload?: {
    progress?: ReconciliationProgress;
    results?: ReconciliationResult[];
    summary?: ReconciliationSummary;
    error?: string;
  };
}

let isCancelled = false;

// Listen for messages from main thread
self.onmessage = async (event: MessageEvent<WorkerMessage>) => {
  const { type, payload } = event.data;

  if (type === 'cancel') {
    isCancelled = true;
    return;
  }

  if (type === 'start' && payload) {
    isCancelled = false;

    try {
      const { tallyData, govtData, settings } = payload;

      // Progress callback
      const onProgress = (progress: ReconciliationProgress) => {
        if (isCancelled) {
          throw new Error('Reconciliation cancelled by user');
        }

        const response: WorkerResponse = {
          type: 'progress',
          payload: { progress }
        };
        self.postMessage(response);
      };

      // Run reconciliation
      const { results, summary } = await reconcileInvoicesV2(
        tallyData,
        govtData,
        settings,
        onProgress
      );

      // Send results back to main thread
      const response: WorkerResponse = {
        type: 'complete',
        payload: { results, summary }
      };
      self.postMessage(response);

    } catch (error) {
      const response: WorkerResponse = {
        type: 'error',
        payload: { 
          error: error instanceof Error ? error.message : 'Unknown error occurred' 
        }
      };
      self.postMessage(response);
    }
  }
};

// Export empty object to make TypeScript happy
export {};
