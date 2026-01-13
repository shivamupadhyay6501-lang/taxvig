/**
 * React Hook for High-Performance Reconciliation (Non-Worker Version)
 * Fallback for environments without Web Worker support
 */

import { useState, useCallback } from 'react';
import { TallyInvoice, GSTR2BInvoice, ReconciliationResult, ReconciliationSummary } from '@/types';
import { ReconciliationSettings } from '@/types/reconciliation-settings';
import { reconcileInvoicesV2, ReconciliationProgress } from '@/lib/reconciliation-engine-v2';

export interface ReconciliationState {
  isRunning: boolean;
  progress: ReconciliationProgress | null;
  results: ReconciliationResult[] | null;
  summary: ReconciliationSummary | null;
  error: string | null;
}

export function useReconciliationV2() {
  const [state, setState] = useState<ReconciliationState>({
    isRunning: false,
    progress: null,
    results: null,
    summary: null,
    error: null,
  });

  const startReconciliation = useCallback(
    async (
      tallyData: TallyInvoice[],
      govtData: GSTR2BInvoice[],
      settings: ReconciliationSettings
    ) => {
      // Reset state
      setState({
        isRunning: true,
        progress: null,
        results: null,
        summary: null,
        error: null,
      });

      try {
        // Progress callback
        const onProgress = (progress: ReconciliationProgress) => {
          setState(prev => ({
            ...prev,
            progress,
          }));
        };

        // Run reconciliation
        const { results, summary } = await reconcileInvoicesV2(
          tallyData,
          govtData,
          settings,
          onProgress
        );

        // Update state with results
        setState({
          isRunning: false,
          progress: null,
          results,
          summary,
          error: null,
        });

      } catch (error) {
        setState(prev => ({
          ...prev,
          isRunning: false,
          error: error instanceof Error ? error.message : 'Unknown error occurred',
          progress: null,
        }));
      }
    },
    []
  );

  const reset = useCallback(() => {
    setState({
      isRunning: false,
      progress: null,
      results: null,
      summary: null,
      error: null,
    });
  }, []);

  return {
    ...state,
    startReconciliation,
    reset,
  };
}
