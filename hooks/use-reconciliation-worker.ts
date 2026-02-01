/**
 * React Hook for High-Performance Reconciliation with Web Worker
 * Supports chunked processing with streaming results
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
  chunkInfo: {
    current: number;
    total: number;
  } | null;
}

export function useReconciliationWorker() {
  const [state, setState] = useState<ReconciliationState>({
    isRunning: false,
    progress: null,
    results: null,
    summary: null,
    error: null,
    chunkInfo: null,
  });

  const workerRef = useRef<Worker | null>(null);

  // Initialize worker
  useEffect(() => {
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

        case 'chunk':
          // Stream chunk results - append to existing results
          setState(prev => ({
            ...prev,
            results: [...(prev.results || []), ...(payload.chunkResults || [])],
            summary: payload.chunkSummary, // Update with cumulative summary
            chunkInfo: {
              current: payload.chunkNumber,
              total: payload.totalChunks,
            },
          }));
          console.log(`📦 Received chunk ${payload.chunkNumber}/${payload.totalChunks} - ${payload.chunkResults?.length} results`);
          break;

        case 'complete':
          setState(prev => ({
            ...prev,
            isRunning: false,
            results: payload.results || prev.results,
            summary: payload.summary || prev.summary,
            progress: null,
            chunkInfo: null,
          }));
          console.log('✅ Reconciliation complete');
          break;

        case 'error':
          setState(prev => ({
            ...prev,
            isRunning: false,
            error: payload.error || 'Unknown error',
            progress: null,
            chunkInfo: null,
          }));
          break;
      }
    };

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, []);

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

      setState({
        isRunning: true,
        progress: null,
        results: null,
        summary: null,
        error: null,
        chunkInfo: null,
      });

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

  const cancelReconciliation = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.postMessage({ type: 'cancel' });
      setState(prev => ({
        ...prev,
        isRunning: false,
        progress: null,
        chunkInfo: null,
      }));
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      isRunning: false,
      progress: null,
      results: null,
      summary: null,
      error: null,
      chunkInfo: null,
    });
  }, []);

  return {
    ...state,
    startReconciliation,
    cancelReconciliation,
    reset,
  };
}
