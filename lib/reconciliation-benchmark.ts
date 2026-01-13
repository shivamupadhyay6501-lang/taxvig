/**
 * Benchmark Utility for Comparing V1 vs V2 Reconciliation Engines
 */

import { TallyInvoice, GSTR2BInvoice, ReconciliationResult } from '@/types';
import { ReconciliationSettings } from '@/types/reconciliation-settings';
import { reconcileInvoices } from './reconciliation-engine';
import { reconcileInvoicesV2 } from './reconciliation-engine-v2';

export interface BenchmarkResult {
  version: 'v1' | 'v2';
  duration: number; // milliseconds
  throughput: number; // invoices per second
  memoryUsed?: number; // MB
  results: ReconciliationResult[];
  summary: {
    totalInvoices: number;
    perfectMatches: number;
    partialMatches: number;
    missingInPortal: number;
    missingInBooks: number;
  };
}

export interface ComparisonResult {
  v1: BenchmarkResult;
  v2: BenchmarkResult;
  speedup: number; // v1 / v2
  accuracyMatch: boolean;
  differences?: {
    perfectMatchesDiff: number;
    partialMatchesDiff: number;
    missingInPortalDiff: number;
    missingInBooksDiff: number;
  };
}

/**
 * Run benchmark for a single engine version
 */
async function runBenchmark(
  version: 'v1' | 'v2',
  tallyData: TallyInvoice[],
  govtData: GSTR2BInvoice[],
  settings: ReconciliationSettings
): Promise<BenchmarkResult> {
  // Measure memory before (if available)
  const memoryBefore = (performance as any).memory?.usedJSHeapSize;

  // Start timer
  const startTime = performance.now();

  // Run reconciliation
  const { results, summary } = version === 'v1'
    ? await reconcileInvoices(tallyData, govtData, settings)
    : await reconcileInvoicesV2(tallyData, govtData, settings);

  // End timer
  const endTime = performance.now();
  const duration = endTime - startTime;

  // Measure memory after (if available)
  const memoryAfter = (performance as any).memory?.usedJSHeapSize;
  const memoryUsed = memoryBefore && memoryAfter
    ? (memoryAfter - memoryBefore) / (1024 * 1024) // Convert to MB
    : undefined;

  // Calculate throughput
  const throughput = (tallyData.length / (duration / 1000));

  return {
    version,
    duration,
    throughput,
    memoryUsed,
    results,
    summary,
  };
}

/**
 * Compare V1 and V2 engines
 */
export async function compareEngines(
  tallyData: TallyInvoice[],
  govtData: GSTR2BInvoice[],
  settings: ReconciliationSettings
): Promise<ComparisonResult> {
  console.log('🏁 Starting benchmark...');
  console.log(`📊 Dataset: ${tallyData.length} Tally + ${govtData.length} GSTR-2B invoices`);

  // Run V1
  console.log('\n⏱️  Running V1 (Old Engine)...');
  const v1Result = await runBenchmark('v1', tallyData, govtData, settings);
  console.log(`✅ V1 completed in ${(v1Result.duration / 1000).toFixed(2)}s`);
  console.log(`   Throughput: ${v1Result.throughput.toFixed(0)} invoices/sec`);
  if (v1Result.memoryUsed) {
    console.log(`   Memory: ${v1Result.memoryUsed.toFixed(2)} MB`);
  }

  // Run V2
  console.log('\n⚡ Running V2 (New Engine)...');
  const v2Result = await runBenchmark('v2', tallyData, govtData, settings);
  console.log(`✅ V2 completed in ${(v2Result.duration / 1000).toFixed(2)}s`);
  console.log(`   Throughput: ${v2Result.throughput.toFixed(0)} invoices/sec`);
  if (v2Result.memoryUsed) {
    console.log(`   Memory: ${v2Result.memoryUsed.toFixed(2)} MB`);
  }

  // Calculate speedup
  const speedup = v1Result.duration / v2Result.duration;
  console.log(`\n🚀 Speedup: ${speedup.toFixed(1)}x faster`);

  // Compare accuracy
  const accuracyMatch = 
    v1Result.summary.perfectMatches === v2Result.summary.perfectMatches &&
    v1Result.summary.partialMatches === v2Result.summary.partialMatches &&
    v1Result.summary.missingInPortal === v2Result.summary.missingInPortal &&
    v1Result.summary.missingInBooks === v2Result.summary.missingInBooks;

  const differences = {
    perfectMatchesDiff: v2Result.summary.perfectMatches - v1Result.summary.perfectMatches,
    partialMatchesDiff: v2Result.summary.partialMatches - v1Result.summary.partialMatches,
    missingInPortalDiff: v2Result.summary.missingInPortal - v1Result.summary.missingInPortal,
    missingInBooksDiff: v2Result.summary.missingInBooks - v1Result.summary.missingInBooks,
  };

  console.log('\n📈 Accuracy Comparison:');
  console.log(`   Perfect Matches: V1=${v1Result.summary.perfectMatches}, V2=${v2Result.summary.perfectMatches} (${differences.perfectMatchesDiff >= 0 ? '+' : ''}${differences.perfectMatchesDiff})`);
  console.log(`   Partial Matches: V1=${v1Result.summary.partialMatches}, V2=${v2Result.summary.partialMatches} (${differences.partialMatchesDiff >= 0 ? '+' : ''}${differences.partialMatchesDiff})`);
  console.log(`   Missing in Portal: V1=${v1Result.summary.missingInPortal}, V2=${v2Result.summary.missingInPortal} (${differences.missingInPortalDiff >= 0 ? '+' : ''}${differences.missingInPortalDiff})`);
  console.log(`   Missing in Books: V1=${v1Result.summary.missingInBooks}, V2=${v2Result.summary.missingInBooks} (${differences.missingInBooksDiff >= 0 ? '+' : ''}${differences.missingInBooksDiff})`);
  console.log(`   Match: ${accuracyMatch ? '✅ Identical' : '⚠️  Different'}`);

  return {
    v1: v1Result,
    v2: v2Result,
    speedup,
    accuracyMatch,
    differences: !accuracyMatch ? differences : undefined,
  };
}

/**
 * Generate benchmark report
 */
export function generateBenchmarkReport(comparison: ComparisonResult): string {
  const { v1, v2, speedup, accuracyMatch, differences } = comparison;

  const report = `
# Reconciliation Engine Benchmark Report

## Performance Comparison

| Metric | V1 (Old) | V2 (New) | Improvement |
|--------|----------|----------|-------------|
| **Duration** | ${(v1.duration / 1000).toFixed(2)}s | ${(v2.duration / 1000).toFixed(2)}s | **${speedup.toFixed(1)}x faster** |
| **Throughput** | ${v1.throughput.toFixed(0)} inv/s | ${v2.throughput.toFixed(0)} inv/s | **${(v2.throughput / v1.throughput).toFixed(1)}x** |
${v1.memoryUsed && v2.memoryUsed ? `| **Memory** | ${v1.memoryUsed.toFixed(2)} MB | ${v2.memoryUsed.toFixed(2)} MB | ${((1 - v2.memoryUsed / v1.memoryUsed) * 100).toFixed(1)}% less |` : ''}

## Accuracy Comparison

| Category | V1 | V2 | Difference |
|----------|----|----|------------|
| **Perfect Matches** | ${v1.summary.perfectMatches} | ${v2.summary.perfectMatches} | ${differences ? (differences.perfectMatchesDiff >= 0 ? '+' : '') + differences.perfectMatchesDiff : '0'} |
| **Partial Matches** | ${v1.summary.partialMatches} | ${v2.summary.partialMatches} | ${differences ? (differences.partialMatchesDiff >= 0 ? '+' : '') + differences.partialMatchesDiff : '0'} |
| **Missing in Portal** | ${v1.summary.missingInPortal} | ${v2.summary.missingInPortal} | ${differences ? (differences.missingInPortalDiff >= 0 ? '+' : '') + differences.missingInPortalDiff : '0'} |
| **Missing in Books** | ${v1.summary.missingInBooks} | ${v2.summary.missingInBooks} | ${differences ? (differences.missingInBooksDiff >= 0 ? '+' : '') + differences.missingInBooksDiff : '0'} |

**Accuracy Match**: ${accuracyMatch ? '✅ Identical Results' : '⚠️  Results Differ'}

## Dataset

- **Tally Invoices**: ${v1.summary.totalInvoices}
- **GSTR-2B Invoices**: ${v2.summary.totalInvoices}

## Conclusion

${speedup > 10 ? '🚀 **Exceptional Performance Gain**' : speedup > 5 ? '⚡ **Significant Performance Gain**' : '✅ **Performance Improvement**'}

V2 engine is **${speedup.toFixed(1)}x faster** than V1, processing ${v2.throughput.toFixed(0)} invoices per second.

${accuracyMatch 
  ? '✅ Both engines produce identical results, confirming V2 accuracy.' 
  : '⚠️  Results differ slightly. Review the differences above to ensure V2 meets requirements.'}

---
*Generated on ${new Date().toLocaleString()}*
`;

  return report;
}

/**
 * Quick benchmark with console output
 */
export async function quickBenchmark(
  tallyData: TallyInvoice[],
  govtData: GSTR2BInvoice[],
  settings: ReconciliationSettings
): Promise<void> {
  const comparison = await compareEngines(tallyData, govtData, settings);
  const report = generateBenchmarkReport(comparison);
  console.log('\n' + report);
}
