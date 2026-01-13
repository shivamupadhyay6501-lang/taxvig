import { TallyInvoice, GSTR2BInvoice, ReconciliationResult, ReconciliationSummary, MatchStatus } from '@/types';
import { ReconciliationSettings, DEFAULT_SETTINGS } from '@/types/reconciliation-settings';
import { isAmountWithinTolerance, isDateWithinTolerance, normalizeGSTIN } from './reconciliation-settings';
import { matchInvoiceNumber, calculateSimilarity } from './fuzzy-matcher';

/**
 * Core Reconciliation Engine
 * Matches Tally/Books data with GSTR-2B Government data
 */

export async function reconcileInvoices(
  tallyData: TallyInvoice[],
  govtData: GSTR2BInvoice[],
  settings: ReconciliationSettings = DEFAULT_SETTINGS as ReconciliationSettings,
  onProgress?: (current: number, total: number, message: string) => void
): Promise<{ results: ReconciliationResult[]; summary: ReconciliationSummary }> {
  const results: ReconciliationResult[] = [];
  const matchedGovtIndices = new Set<number>();

  // Filter out small invoices if configured
  const filteredTallyData = settings.ignore_below_amount > 0
    ? tallyData.filter(inv => inv.totalAmount >= settings.ignore_below_amount)
    : tallyData;

  const filteredGovtData = settings.ignore_below_amount > 0
    ? govtData.filter(inv => (inv.taxableValue + inv.totalTax) >= settings.ignore_below_amount)
    : govtData;

  const totalInvoices = filteredTallyData.length;
  const chunkSize = 100; // Process 100 invoices at a time

  // Process in chunks to allow UI updates
  for (let chunkStart = 0; chunkStart < totalInvoices; chunkStart += chunkSize) {
    const chunkEnd = Math.min(chunkStart + chunkSize, totalInvoices);
    
    // Report progress before processing chunk
    if (onProgress) {
      onProgress(chunkStart, totalInvoices, `Matching invoices ${chunkStart} to ${chunkEnd}...`);
      // Yield to browser to update UI
      await new Promise(resolve => setTimeout(resolve, 0));
    }

    // Process chunk
    for (let i = chunkStart; i < chunkEnd; i++) {
      const tallyInv = filteredTallyData[i];
      let bestMatch: { index: number; similarity: number } | undefined;

      filteredGovtData.forEach((govtInv, index) => {
        if (matchedGovtIndices.has(index)) return;

        // Check if invoice numbers match
        if (matchInvoiceNumber(tallyInv.invoiceNumber, govtInv.invoiceNumber)) {
          const similarity = calculateSimilarity(tallyInv.invoiceNumber, govtInv.invoiceNumber);
          
          if (!bestMatch || similarity > bestMatch.similarity) {
            bestMatch = { index, similarity };
          }
        }
      });

      if (bestMatch) {
        const govtInv = filteredGovtData[bestMatch.index];
        matchedGovtIndices.add(bestMatch.index);

        const discrepancies: string[] = [];
        let status: MatchStatus = 'perfect';

      // Check tax amount with tolerance
      if (!isAmountWithinTolerance(tallyInv.totalTax, govtInv.totalTax, settings)) {
        discrepancies.push(`Tax amount mismatch: ₹${tallyInv.totalTax} vs ₹${govtInv.totalTax}`);
        status = 'partial';
      }

      // Check individual tax components if configured
      if (settings.match_tax_components) {
        if (!isAmountWithinTolerance(tallyInv.cgst, govtInv.cgst, settings)) {
          discrepancies.push(`CGST mismatch: ₹${tallyInv.cgst} vs ₹${govtInv.cgst}`);
          status = 'partial';
        }
        if (!isAmountWithinTolerance(tallyInv.sgst, govtInv.sgst, settings)) {
          discrepancies.push(`SGST mismatch: ₹${tallyInv.sgst} vs ₹${govtInv.sgst}`);
          status = 'partial';
        }
        if (!isAmountWithinTolerance(tallyInv.igst, govtInv.igst, settings)) {
          discrepancies.push(`IGST mismatch: ₹${tallyInv.igst} vs ₹${govtInv.igst}`);
          status = 'partial';
        }
      }

      // Check GSTIN with tolerance
      const tallyGSTIN = normalizeGSTIN(tallyInv.vendorGSTIN, settings.gstin_strict);
      const govtGSTIN = normalizeGSTIN(govtInv.supplierGSTIN, settings.gstin_strict);
      if (tallyGSTIN !== govtGSTIN) {
        discrepancies.push(`GSTIN mismatch: ${tallyInv.vendorGSTIN} vs ${govtInv.supplierGSTIN}`);
        status = 'partial';
      }

      // Check taxable value with tolerance
      if (!isAmountWithinTolerance(tallyInv.taxableValue, govtInv.taxableValue, settings)) {
        discrepancies.push(`Taxable value mismatch: ₹${tallyInv.taxableValue} vs ₹${govtInv.taxableValue}`);
        status = 'partial';
      }

      // Check date with tolerance
      if (!isDateWithinTolerance(tallyInv.invoiceDate, govtInv.invoiceDate, settings)) {
        discrepancies.push(`Date mismatch: ${tallyInv.invoiceDate} vs ${govtInv.invoiceDate}`);
        status = 'partial';
      }

      results.push({
        id: `${tallyInv.invoiceNumber}-${Date.now()}`,
        invoiceNumber: tallyInv.invoiceNumber,
        status,
        tallyData: tallyInv,
        govtData: govtInv,
        discrepancies: discrepancies.length > 0 ? discrepancies : undefined,
      });
    } else {
      // Missing in portal
      results.push({
        id: `${tallyInv.invoiceNumber}-${Date.now()}`,
        invoiceNumber: tallyInv.invoiceNumber,
        status: 'missing_in_portal',
        tallyData: tallyInv,
        potentialRecovery: tallyInv.totalTax,
      });
    }
    }
  }

  // Report final progress
  if (onProgress) {
    onProgress(totalInvoices, totalInvoices, 'Finalizing results...');
  }

  // Find invoices in Govt data but not in books
  filteredGovtData.forEach((govtInv, index) => {
    if (!matchedGovtIndices.has(index)) {
      results.push({
        id: `${govtInv.invoiceNumber}-${Date.now()}`,
        invoiceNumber: govtInv.invoiceNumber,
        status: 'missing_in_books',
        govtData: govtInv,
      });
    }
  });

  // Calculate summary
  const summary = calculateSummary(results);

  return { results, summary };
}

function calculateSummary(results: ReconciliationResult[]): ReconciliationSummary {
  const summary: ReconciliationSummary = {
    totalInvoices: results.length,
    perfectMatches: 0,
    partialMatches: 0,
    missingInPortal: 0,
    missingInBooks: 0,
    potentialRecovery: 0,
    riskLevel: 'low',
  };

  results.forEach((result) => {
    switch (result.status) {
      case 'perfect':
        summary.perfectMatches++;
        break;
      case 'partial':
        summary.partialMatches++;
        break;
      case 'missing_in_portal':
        summary.missingInPortal++;
        summary.potentialRecovery += result.potentialRecovery || 0;
        break;
      case 'missing_in_books':
        summary.missingInBooks++;
        break;
    }
  });

  // Calculate risk level
  const mismatchRate = (summary.partialMatches + summary.missingInPortal) / summary.totalInvoices;
  if (mismatchRate > 0.2) {
    summary.riskLevel = 'high';
  } else if (mismatchRate > 0.1) {
    summary.riskLevel = 'medium';
  }

  return summary;
}
