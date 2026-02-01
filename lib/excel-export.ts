/**
 * Professional Excel Export for Reconciliation Results
 * Creates formatted Excel file that can be opened in Excel, Tally, etc.
 */

import * as XLSX from 'xlsx';

export interface ExportResult {
  id: string;
  invoiceNumber: string;
  status: string;
  tallyData?: any;
  govtData?: any;
  discrepancies?: string[];
  potentialRecovery?: number;
}

export interface ExportSummary {
  total?: number;
  totalInvoices?: number;
  perfect?: number;
  perfectMatches?: number;
  partial?: number;
  partialMatches?: number;
  missingInPortal: number;
  missingInBooks: number;
  potentialRecovery: number;
  riskLevel?: string;
}

/**
 * Export reconciliation results to Excel
 */
export function exportToExcel(
  results: ExportResult[],
  summary: ExportSummary,
  clientName: string,
  period: string
) {
  // Normalize summary properties (support both naming conventions)
  const totalInvoices = summary.totalInvoices || summary.total || 0;
  const perfectMatches = summary.perfectMatches || summary.perfect || 0;
  const partialMatches = summary.partialMatches || summary.partial || 0;
  
  // Create workbook
  const wb = XLSX.utils.book_new();

  // Sheet 1: Summary
  const summaryData = [
    ['Reconciliation Report'],
    ['Client:', clientName],
    ['Period:', period],
    ['Generated:', new Date().toLocaleString('en-IN')],
    [],
    ['Summary'],
    ['Total Invoices', totalInvoices],
    ['Perfect Matches', perfectMatches],
    ['Partial Matches', partialMatches],
    ['Missing in Portal', summary.missingInPortal],
    ['Missing in Books', summary.missingInBooks],
    ['Potential Recovery', `₹${summary.potentialRecovery.toLocaleString('en-IN')}`],
    ['Risk Level', (summary.riskLevel || 'unknown').toUpperCase()],
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

  // Sheet 2: All Results
  const allResultsData = results.map(r => ({
    'Invoice Number': r.invoiceNumber,
    'Status': r.status.replace(/_/g, ' ').toUpperCase(),
    'Tally Vendor': r.tallyData?.vendor || '-',
    'Tally GSTIN': r.tallyData?.vendorGSTIN || '-',
    'Tally Amount': r.tallyData?.amount || 0,
    'Tally Date': r.tallyData?.invoiceDate || '-',
    'Portal Vendor': r.govtData?.vendor || '-',
    'Portal GSTIN': r.govtData?.supplierGSTIN || '-',
    'Portal Amount': r.govtData?.amount || 0,
    'Portal Date': r.govtData?.invoiceDate || '-',
    'Discrepancies': r.discrepancies?.join('; ') || '-',
    'Potential Recovery': r.potentialRecovery || 0,
  }));
  const wsAll = XLSX.utils.json_to_sheet(allResultsData);
  XLSX.utils.book_append_sheet(wb, wsAll, 'All Results');

  // Sheet 3: Perfect Matches
  const perfectData = results
    .filter(r => r.status === 'perfect')
    .map(r => ({
      'Invoice Number': r.invoiceNumber,
      'Vendor': r.tallyData?.vendor || '-',
      'GSTIN': r.tallyData?.vendorGSTIN || '-',
      'Amount': r.tallyData?.amount || 0,
      'Date': r.tallyData?.invoiceDate || '-',
    }));
  if (perfectData.length > 0) {
    const wsPerfect = XLSX.utils.json_to_sheet(perfectData);
    XLSX.utils.book_append_sheet(wb, wsPerfect, 'Perfect Matches');
  }

  // Sheet 4: Partial Matches
  const partialData = results
    .filter(r => r.status === 'partial')
    .map(r => ({
      'Invoice Number': r.invoiceNumber,
      'Tally Vendor': r.tallyData?.vendor || '-',
      'Tally Amount': r.tallyData?.amount || 0,
      'Portal Vendor': r.govtData?.vendor || '-',
      'Portal Amount': r.govtData?.amount || 0,
      'Discrepancies': r.discrepancies?.join('; ') || '-',
    }));
  if (partialData.length > 0) {
    const wsPartial = XLSX.utils.json_to_sheet(partialData);
    XLSX.utils.book_append_sheet(wb, wsPartial, 'Partial Matches');
  }

  // Sheet 5: Missing in Portal
  const missingPortalData = results
    .filter(r => r.status === 'missing_in_portal')
    .map(r => ({
      'Invoice Number': r.invoiceNumber,
      'Vendor': r.tallyData?.vendor || '-',
      'GSTIN': r.tallyData?.vendorGSTIN || '-',
      'Amount': r.tallyData?.amount || 0,
      'Date': r.tallyData?.invoiceDate || '-',
      'Potential Recovery': r.potentialRecovery || 0,
    }));
  if (missingPortalData.length > 0) {
    const wsMissingPortal = XLSX.utils.json_to_sheet(missingPortalData);
    XLSX.utils.book_append_sheet(wb, wsMissingPortal, 'Missing in Portal');
  }

  // Sheet 6: Missing in Books
  const missingBooksData = results
    .filter(r => r.status === 'missing_in_books')
    .map(r => ({
      'Invoice Number': r.invoiceNumber,
      'Vendor': r.govtData?.vendor || '-',
      'GSTIN': r.govtData?.supplierGSTIN || '-',
      'Amount': r.govtData?.amount || 0,
      'Date': r.govtData?.invoiceDate || '-',
      'POS': r.govtData?.pos || '-',
    }));
  if (missingBooksData.length > 0) {
    const wsMissingBooks = XLSX.utils.json_to_sheet(missingBooksData);
    XLSX.utils.book_append_sheet(wb, wsMissingBooks, 'Missing in Books');
  }

  // Generate filename
  const filename = `Reconciliation_${clientName.replace(/[^a-z0-9]/gi, '_')}_${period}.xlsx`;

  // Write file
  XLSX.writeFile(wb, filename);

  return filename;
}
