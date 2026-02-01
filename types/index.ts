// User & Client Types
export interface User {
  uid: string;
  email: string;
  displayName?: string;
  subscriptionStatus: 'trial' | 'active' | 'expired';
  caFirmDetails?: {
    firmName: string;
    gstin?: string;
    phone?: string;
  };
  createdAt: Date;
}

export interface Client {
  id: string;
  gstin: string;
  legalName: string;
  financialYear: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

// Invoice & Data Types
export interface TallyInvoice {
  invoiceNumber: string;
  invoiceDate: string;
  vendorGSTIN: string;
  vendorName: string;
  taxableValue: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  totalAmount: number;
}

export interface GSTR2BInvoice {
  invoiceNumber: string;
  invoiceDate: string;
  supplierGSTIN: string;
  supplierName: string;
  taxableValue: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  pos: string; // Place of Supply
}

// Reconciliation Types
export type MatchStatus = 'perfect' | 'partial' | 'missing_in_portal' | 'missing_in_books';

export interface ReconciliationResult {
  id: string;
  invoiceNumber: string;
  status: MatchStatus;
  tallyData?: TallyInvoice;
  govtData?: GSTR2BInvoice;
  discrepancies?: string[];
  potentialRecovery?: number;
}

export interface ReconciliationSummary {
  totalInvoices: number;
  perfectMatches: number;
  partialMatches: number;
  missingInPortal: number;
  missingInBooks: number;
  potentialRecovery: number;
  riskLevel: 'low' | 'medium' | 'high';
  totalTaxableValue?: number;
  totalIgst?: number;
  totalCgst?: number;
  totalSgst?: number;
}

// Period Data
export interface PeriodData {
  clientId: string;
  period: string; // Format: YYYY-MM
  tallyData: TallyInvoice[];
  govtData2B: GSTR2BInvoice[];
  reconciliationResults?: ReconciliationResult[];
  reconciliationSummary?: ReconciliationSummary;
  createdAt: Date;
  updatedAt: Date;
}

// IMS Types
export type IMSAction = 'accept' | 'reject' | 'pending';

export interface IMSInvoice extends GSTR2BInvoice {
  action: IMSAction;
  reason?: string;
}
