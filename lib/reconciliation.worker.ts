/**
 * Web Worker for High-Performance Reconciliation
 * PROFESSIONAL ARCHITECTURE: Index entire GSTR-2B, chunk only Tally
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
  type: 'progress' | 'chunk' | 'complete' | 'error';
  payload?: {
    progress?: ReconciliationProgress;
    chunkResults?: ReconciliationResult[];
    chunkSummary?: ReconciliationSummary;
    chunkNumber?: number;
    totalChunks?: number;
    results?: ReconciliationResult[];
    summary?: ReconciliationSummary;
    error?: string;
  };
}

let isCancelled = false;
const CHUNK_SIZE = 1000; // Process 1K Tally invoices at a time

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

      // PROFESSIONAL APPROACH: Always process FULL GSTR-2B data
      // Only chunk Tally data for UI responsiveness
      
      // If Tally data is small, process normally (no chunking needed)
      if (tallyData.length <= CHUNK_SIZE) {
        const onProgress = (progress: ReconciliationProgress) => {
          if (isCancelled) throw new Error('Cancelled');
          self.postMessage({ type: 'progress', payload: { progress } });
        };

        const { results, summary } = await reconcileInvoicesV2(
          tallyData,
          govtData, // FULL GSTR-2B data
          settings,
          onProgress
        );

        self.postMessage({ type: 'complete', payload: { results, summary } });
        return;
      }

      // CHUNKED PROCESSING for large Tally datasets
      // BUT: GSTR-2B is NEVER chunked (always full dataset)
      const totalChunks = Math.ceil(tallyData.length / CHUNK_SIZE);
      
      let allResults: ReconciliationResult[] = [];
      let allMatchedGovtIndices = new Set<number>(); // Track ALL matched GSTR invoices across chunks
      let aggregateSummary: ReconciliationSummary = {
        totalInvoices: 0,
        perfectMatches: 0,
        partialMatches: 0,
        missingInPortal: 0,
        missingInBooks: 0,
        potentialRecovery: 0,
        riskLevel: 'low',
        totalTaxableValue: 0,
        totalIgst: 0,
        totalCgst: 0,
        totalSgst: 0,
      };

      console.log(`� PSROFESSIONAL MODE: Processing ${tallyData.length} Tally invoices in ${totalChunks} chunks`);
      console.log(`📚 GSTR-2B: ${govtData.length} invoices (FULL dataset, never chunked)`);

      for (let i = 0; i < totalChunks; i++) {
        if (isCancelled) throw new Error('Cancelled');

        const start = i * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, tallyData.length);
        
        const tallyChunk = tallyData.slice(start, end);
        // CRITICAL: Always use FULL govtData, never chunk it!

        console.log(`📦 Chunk ${i + 1}/${totalChunks}: ${tallyChunk.length} Tally vs ${govtData.length} GSTR-2B`);

        const onProgress = (progress: ReconciliationProgress) => {
          if (isCancelled) throw new Error('Cancelled');
          // Adjust progress to account for chunks
          const adjustedProgress = {
            ...progress,
            phase: `Batch ${i + 1}/${totalChunks} - ${progress.phase}`,
            percentage: ((i / totalChunks) * 100) + (progress.percentage / totalChunks),
          };
          self.postMessage({ type: 'progress', payload: { progress: adjustedProgress } });
        };

        // CRITICAL: Pass returnMatchedGovtIndices=true to get matched indices
        const { results: chunkResults, summary: chunkSummary, matchedGovtIndices } = await reconcileInvoicesV2(
          tallyChunk,
          govtData, // ALWAYS FULL GSTR-2B DATA
          settings,
          onProgress,
          true // Return matched indices, DON'T add missing_in_books yet
        );

        // Accumulate matched GSTR indices across ALL chunks
        if (matchedGovtIndices) {
          matchedGovtIndices.forEach(idx => allMatchedGovtIndices.add(idx));
        }

        // Accumulate results (no duplicates because each Tally invoice processed once)
        allResults.push(...chunkResults);
        
        // Aggregate summary (excluding missing_in_books for now)
        aggregateSummary.totalInvoices += chunkSummary.totalInvoices;
        aggregateSummary.perfectMatches += chunkSummary.perfectMatches;
        aggregateSummary.partialMatches += chunkSummary.partialMatches;
        aggregateSummary.missingInPortal += chunkSummary.missingInPortal;
        // NOTE: missingInBooks will be calculated at the END
        aggregateSummary.potentialRecovery += chunkSummary.potentialRecovery;
        aggregateSummary.totalTaxableValue = (aggregateSummary.totalTaxableValue || 0) + (chunkSummary.totalTaxableValue || 0);
        aggregateSummary.totalIgst = (aggregateSummary.totalIgst || 0) + (chunkSummary.totalIgst || 0);
        aggregateSummary.totalCgst = (aggregateSummary.totalCgst || 0) + (chunkSummary.totalCgst || 0);
        aggregateSummary.totalSgst = (aggregateSummary.totalSgst || 0) + (chunkSummary.totalSgst || 0);

        // Stream chunk results immediately
        self.postMessage({
          type: 'chunk',
          payload: {
            chunkResults,
            chunkSummary: aggregateSummary, // Send cumulative summary (without missing_in_books yet)
            chunkNumber: i + 1,
            totalChunks,
          }
        });

        console.log(`✅ Chunk ${i + 1}/${totalChunks} complete - ${chunkResults.length} results`);
        
        // Small delay between chunks to keep UI responsive
        await new Promise(resolve => setTimeout(resolve, 10));
      }

      // FINAL PHASE: Add missing_in_books ONCE at the end
      console.log(`🔍 Final phase: Checking for missing_in_books from ${govtData.length} GSTR invoices`);
      console.log(`📊 Matched GSTR invoices across all chunks: ${allMatchedGovtIndices.size}`);
      
      for (let i = 0; i < govtData.length; i++) {
        if (!allMatchedGovtIndices.has(i)) {
          const govtInv = govtData[i];
          allResults.push({
            id: `missing-books-${govtInv.invoiceNumber}-${i}`,
            invoiceNumber: govtInv.invoiceNumber,
            status: 'missing_in_books',
            govtData: govtInv,
          });
          aggregateSummary.missingInBooks++;
          aggregateSummary.totalInvoices++;
        }
      }

      console.log(`✅ Added ${aggregateSummary.missingInBooks} missing_in_books entries`);

      // Calculate final risk level
      const discrepancyRate = aggregateSummary.totalInvoices > 0
        ? (aggregateSummary.missingInPortal + aggregateSummary.missingInBooks) / aggregateSummary.totalInvoices
        : 0;
      
      aggregateSummary.riskLevel = discrepancyRate > 0.1 ? 'high' : discrepancyRate > 0.05 ? 'medium' : 'low';

      // Send final complete message
      self.postMessage({
        type: 'complete',
        payload: {
          results: allResults,
          summary: aggregateSummary
        }
      });

      console.log(`🎉 All ${totalChunks} chunks processed - Total: ${allResults.length} results`);
      console.log(`📊 Final breakdown: ${aggregateSummary.perfectMatches} perfect, ${aggregateSummary.partialMatches} partial, ${aggregateSummary.missingInPortal} missing portal, ${aggregateSummary.missingInBooks} missing books`);

    } catch (error) {
      self.postMessage({
        type: 'error',
        payload: { 
          error: error instanceof Error ? error.message : 'Unknown error' 
        }
      });
    }
  }
};

export {};
