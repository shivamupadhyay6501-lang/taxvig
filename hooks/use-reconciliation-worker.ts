/**
 * React Hook for High-Performance Reconciliation with Web Worker
 * Provides non-blocking reconciliation with progress updates
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { TallyInvoice, GSTR2BInvoice, ReconciliationResult, ReconciliationSummary } from '@/types';
import { ReconciliationSettings } from '@/types/reconciliation-settings';
import { ReconciliationProgress } from '@/lib/reconciliation-engine-v2';

export interface ReconciliationState {
  isRunning: boolean;
  progress: ReconciliationProgress | null;
  results: ReconciliationResult[] | null;
  summary: ReconciliationSummary | null;
  error: string | null;
}

export function useReconciliationWorker() {
  const [state, setState] = useState<ReconciliationState>({
    isRunning: false,
    progress: null,
    results: null,
    summary: null,
    error: null,
  });

  const workerRef = useRef<Worker | null>(null);

  // Initialize worker
  useEffect(() => {
    // Create worker (Next.js will handle the bundling)
    workerRef.current = new Worker(
      new URL('../lib/reconciliation.worker.ts', import.meta.url),
      { type: 'module' }
    );

    // Handle messages from worker
    workerRef.current.onmessage = (event) => {
      const { type, payload } = event.data;

      switch (type) {
        case 'progress':
          setState(prev => ({
            ...prev,
            progress: payload.progress,
          }));
          break;

        case 'complete':
          setState(prev => ({
            ...prev,
            isRunning: false,
            results: payload.results,
            summary: payload.summary,
            progress: null,
          }));
          break;

        case 'error':
          setState(prev => ({
            ...prev,
            isRunning: false,
            error: payload.error,
            progress: null,
          }));
          break;
      }
    };

    // Cleanup on unmount
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, []);

  // Start reconciliation
  const startReconciliation = useCallback(
    (
      tallyData: TallyInvoice[],
      govtData: GSTR2BInvoice[],
      settings: ReconciliationSettings
    ) => {
      if (!workerRef.current) {
        setState(prev => ({
          ...prev,
          error: 'Worker not initialized',
        }));
        return;
      }

      // Reset state
      setState({
        isRunning: true,
        progress: null,
        results: null,
        summary: null,
        error: null,
      });

      // Send data to worker
      workerRef.current.postMessage({
        type: 'start',
        payload: {
          tallyData,
          govtData,
          settings,
        },
      });
    },
    []
  );

  // Cancel reconciliation
  const cancelReconciliation = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.postMessage({ type: 'cancel' });
      setState(prev => ({
        ...prev,
        isRunning: false,
        progress: null,
      }));
    }
  }, []);

  // Reset state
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
    cancelReconciliation,
    reset,
  };
}
