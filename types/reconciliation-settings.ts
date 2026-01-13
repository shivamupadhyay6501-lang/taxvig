/**
 * Reconciliation Settings Types
 * Per-client tolerance and matching rules
 */

export interface ReconciliationSettings {
  id?: string;
  client_id: string;
  
  // Amount tolerance
  amount_tolerance_type: 'strict' | 'percentage' | 'fixed';
  amount_tolerance_value: number; // 0 for strict, 0.5 for 0.5%, 10 for ₹10
  
  // Date tolerance
  date_tolerance_days: number; // 0 = exact, 2 = ±2 days, -1 = ignore
  
  // GSTIN matching
  gstin_strict: boolean; // true = exact match, false = ignore spaces/dashes
  
  // Minimum invoice amount
  ignore_below_amount: number; // 0 = don't ignore, 1000 = ignore below ₹1000
  
  // Tax component matching
  match_tax_components: boolean; // true = match CGST/SGST/IGST separately, false = total only
  
  created_at?: string;
  updated_at?: string;
}

export const DEFAULT_SETTINGS: Omit<ReconciliationSettings, 'id' | 'client_id' | 'created_at' | 'updated_at'> = {
  amount_tolerance_type: 'percentage',
  amount_tolerance_value: 0.5, // 0.5% tolerance
  date_tolerance_days: 2, // ±2 days
  gstin_strict: false, // Ignore formatting
  ignore_below_amount: 0, // Don't ignore any
  match_tax_components: false, // Match total tax only
};
