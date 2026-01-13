/**
 * IMS (Invoice Management System) Actions
 * Government GST Portal integration for Accept/Reject/Pending
 */

import { ReconciliationResult } from '@/types';

export type IMSAction = 'ACCEPT' | 'REJECT' | 'PENDING' | 'NOT_IN_2B';

export interface IMSRecommendation {
  action: IMSAction;
  reason: string;
  badge: string;
  badgeColor: string;
}

export interface IMSActionData {
  invoiceId: string;
  action: IMSAction;
  reason: string;
  processedDate: string;
}

export interface IMSSummary {
  totalAccepted: number;
  totalRejected: number;
  totalPending: number;
  totalNotIn2B: number;
  itcAccepted: number;
  itcRejected: number;
  itcPending: number;
}

/**
 * Smart IMS Action Recommendation Engine
 */
export function getIMSRecommendation(result: ReconciliationResult): IMSRecommendation {
  const { status, discrepancies, potentialRecovery, tallyData, govtData } = result;
  
  // Perfect Match → ACCEPT
  if (status === 'perfect') {
    return {
      action: 'ACCEPT',
      reason: 'Perfect match - all fields verified',
      badge: 'Safe to Claim',
      badgeColor: 'bg-green-500'
    };
  }
  
  // Partial Match → Check amount difference
  if (status === 'partial') {
    const tallyAmount = (tallyData as any)?.amount || (tallyData as any)?.totalAmount || 0;
    const govtAmount = (govtData as any)?.amount || (govtData as any)?.totalAmount || 0;
    const amountDiff = Math.abs(tallyAmount - govtAmount);
    
    // Small difference (typos/format) → ACCEPT
    if (amountDiff <= 10) {
      return {
        action: 'ACCEPT',
        reason: `Minor difference (₹${amountDiff.toFixed(2)}) - likely typo/rounding`,
        badge: 'Review & Accept',
        badgeColor: 'bg-blue-500'
      };
    }
    
    // Medium difference → PENDING
    if (amountDiff <= 1000) {
      return {
        action: 'PENDING',
        reason: `Amount mismatch: ₹${amountDiff.toFixed(2)} - verify with vendor`,
        badge: 'Hold for Next Month',
        badgeColor: 'bg-orange-500'
      };
    }
    
    // Large difference → REJECT
    return {
      action: 'REJECT',
      reason: `Large mismatch: ₹${amountDiff.toFixed(2)} - possible fraud`,
      badge: 'Risk - Reject',
      badgeColor: 'bg-red-500'
    };
  }
  
  // Missing in Books → REJECT
  if (status === 'missing_in_books') {
    return {
      action: 'REJECT',
      reason: 'Not in our books - verify genuineness before accepting',
      badge: 'Risk of Wrong ITC',
      badgeColor: 'bg-red-500'
    };
  }
  
  // Missing in Portal → Can't process
  if (status === 'missing_in_portal') {
    return {
      action: 'NOT_IN_2B',
      reason: 'Vendor has not uploaded to GST Portal yet',
      badge: 'Not in GSTR-2B',
      badgeColor: 'bg-gray-500'
    };
  }
  
  // Default
  return {
    action: 'PENDING',
    reason: 'Requires manual review',
    badge: 'Review Required',
    badgeColor: 'bg-yellow-500'
  };
}

/**
 * Calculate IMS Summary
 */
export function calculateIMSSummary(
  results: ReconciliationResult[],
  actions: Map<string, IMSAction>
): IMSSummary {
  let totalAccepted = 0;
  let totalRejected = 0;
  let totalPending = 0;
  let totalNotIn2B = 0;
  let itcAccepted = 0;
  let itcRejected = 0;
  let itcPending = 0;
  
  results.forEach(result => {
    const action = actions.get(result.id) || getIMSRecommendation(result).action;
    const itcAmount = (result.govtData as any)?.amount || (result.govtData as any)?.totalAmount || (result.tallyData as any)?.amount || (result.tallyData as any)?.totalAmount || 0;
    
    switch (action) {
      case 'ACCEPT':
        totalAccepted++;
        itcAccepted += itcAmount;
        break;
      case 'REJECT':
        totalRejected++;
        itcRejected += itcAmount;
        break;
      case 'PENDING':
        totalPending++;
        itcPending += itcAmount;
        break;
      case 'NOT_IN_2B':
        totalNotIn2B++;
        break;
    }
  });
  
  return {
    totalAccepted,
    totalRejected,
    totalPending,
    totalNotIn2B,
    itcAccepted,
    itcRejected,
    itcPending
  };
}

/**
 * Debug Helper: Check why b2b array is empty
 */
export function debugGSTNGeneration(
  results: ReconciliationResult[],
  actions: Map<string, IMSAction>
): {
  totalResults: number;
  skippedNotIn2B: number;
  skippedNoGSTIN: number;
  included: number;
  details: Array<{
    invoiceNumber: string;
    action: IMSAction;
    supplierGSTIN: string;
    reason: string;
  }>;
} {
  const debug = {
    totalResults: results.length,
    skippedNotIn2B: 0,
    skippedNoGSTIN: 0,
    included: 0,
    details: [] as any[]
  };

  results.forEach(result => {
    const userAction = actions.get(result.id);
    const action = userAction || getIMSRecommendation(result).action;
    
    // Flexible GSTIN extraction
    const govtData = result.govtData as any;
    const tallyData = result.tallyData as any;
    
    const supplierGSTIN = 
      govtData?.supplierGSTIN || 
      govtData?.gstin ||
      govtData?.ctin ||
      tallyData?.vendorGSTIN ||
      tallyData?.gstin ||
      tallyData?.partyGSTIN ||
      '';

    if (action === 'NOT_IN_2B') {
      debug.skippedNotIn2B++;
      debug.details.push({
        invoiceNumber: result.invoiceNumber,
        action,
        supplierGSTIN,
        reason: 'Skipped: NOT_IN_2B (missing in portal)'
      });
      return;
    }

    if (!supplierGSTIN) {
      debug.skippedNoGSTIN++;
      debug.details.push({
        invoiceNumber: result.invoiceNumber,
        action,
        supplierGSTIN: 'MISSING',
        reason: 'Skipped: No supplier GSTIN found',
        govtData: result.govtData,
        tallyData: result.tallyData
      });
      return;
    }

    debug.included++;
    debug.details.push({
      invoiceNumber: result.invoiceNumber,
      action,
      supplierGSTIN,
      reason: 'Included in JSON'
    });
  });

  return debug;
}

/**
 * ULTRA-SMART IMS JSON Generator
 * Handles all edge cases, validates data, auto-corrects issues
 */

interface ValidationIssue {
  invoiceNumber: string;
  severity: 'error' | 'warning' | 'info';
  field: string;
  issue: string;
  autoFixed: boolean;
  originalValue?: any;
  fixedValue?: any;
}

interface GenerationResult {
  json: string;
  stats: {
    total: number;
    included: number;
    skipped: number;
    autoFixed: number;
  };
  issues: ValidationIssue[];
}

/**
 * Smart field extractor with fuzzy matching
 */
function extractField(data: any, fieldNames: string[], defaultValue: any = ''): any {
  if (!data) return defaultValue;
  
  // Try exact matches first
  for (const field of fieldNames) {
    if (data[field] !== undefined && data[field] !== null && data[field] !== '') {
      return data[field];
    }
  }
  
  // Try case-insensitive fuzzy matching
  const dataKeys = Object.keys(data);
  for (const field of fieldNames) {
    const fuzzyMatch = dataKeys.find(key => 
      key.toLowerCase().includes(field.toLowerCase()) ||
      field.toLowerCase().includes(key.toLowerCase())
    );
    if (fuzzyMatch && data[fuzzyMatch]) {
      return data[fuzzyMatch];
    }
  }
  
  return defaultValue;
}

/**
 * Validate and sanitize GSTIN
 */
function validateGSTIN(gstin: string): { valid: boolean; sanitized: string; issue?: string } {
  if (!gstin) return { valid: false, sanitized: '', issue: 'GSTIN is empty' };
  
  // Remove spaces and convert to uppercase
  let sanitized = gstin.toString().trim().toUpperCase().replace(/\s+/g, '');
  
  // GSTIN should be 15 characters
  if (sanitized.length !== 15) {
    return { 
      valid: false, 
      sanitized, 
      issue: `GSTIN length is ${sanitized.length}, expected 15` 
    };
  }
  
  // Basic format check: 2 digits + 10 alphanumeric + 1 digit + 1 alpha + 1 alphanumeric
  const gstinPattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}[Z]{1}[0-9A-Z]{1}$/;
  if (!gstinPattern.test(sanitized)) {
    return { 
      valid: false, 
      sanitized, 
      issue: 'GSTIN format is invalid' 
    };
  }
  
  return { valid: true, sanitized };
}

/**
 * Validate and format date
 */
function validateDate(date: any): { valid: boolean; formatted: string; issue?: string } {
  if (!date) return { valid: false, formatted: '', issue: 'Date is empty' };
  
  try {
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) {
      return { valid: false, formatted: '', issue: 'Invalid date format' };
    }
    
    const day = String(dateObj.getDate()).padStart(2, '0');
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const year = dateObj.getFullYear();
    
    return { valid: true, formatted: `${day}-${month}-${year}` };
  } catch (error) {
    return { valid: false, formatted: '', issue: 'Date parsing failed' };
  }
}

/**
 * Validate amount
 */
function validateAmount(amount: any): { valid: boolean; value: number; issue?: string } {
  if (amount === undefined || amount === null || amount === '') {
    return { valid: false, value: 0, issue: 'Amount is empty' };
  }
  
  const numAmount = typeof amount === 'string' ? parseFloat(amount.replace(/,/g, '')) : Number(amount);
  
  if (isNaN(numAmount)) {
    return { valid: false, value: 0, issue: 'Amount is not a number' };
  }
  
  if (numAmount < 0) {
    return { valid: false, value: 0, issue: 'Amount is negative' };
  }
  
  if (numAmount === 0) {
    return { valid: false, value: 0, issue: 'Amount is zero' };
  }
  
  return { valid: true, value: Math.round(numAmount * 100) / 100 }; // Round to 2 decimals
}

/**
 * Generate GSTN IMS JSON with advanced validation and auto-correction
 */
export function generateGSTNBulkJSONSmart(
  results: ReconciliationResult[],
  actions: Map<string, IMSAction>,
  recipientGSTIN: string
): GenerationResult {
  const issues: ValidationIssue[] = [];
  let autoFixedCount = 0;
  let includedCount = 0;
  let skippedCount = 0;
  
  const imsData = {
    gstin: recipientGSTIN,
    fp: getCurrentFinancialPeriod(),
    gt: 0,
    cur_gt: 0,
    b2b: [] as any[]
  };
  
  const supplierMap = new Map<string, any[]>();
  
  results.forEach(result => {
    const userAction = actions.get(result.id);
    const action = userAction || getIMSRecommendation(result).action;
    
    // Skip NOT_IN_2B
    if (action === 'NOT_IN_2B') {
      skippedCount++;
      issues.push({
        invoiceNumber: result.invoiceNumber,
        severity: 'info',
        field: 'status',
        issue: 'Invoice not in GSTR-2B (vendor hasn\'t uploaded)',
        autoFixed: false
      });
      return;
    }
    
    const govtData = result.govtData as any;
    const tallyData = result.tallyData as any;
    
    // Extract GSTIN with multiple fallbacks
    const rawGSTIN = extractField(
      govtData || tallyData,
      ['supplierGSTIN', 'gstin', 'ctin', 'vendorGSTIN', 'partyGSTIN', 'supplier_gstin', 'party_gstin'],
      ''
    );
    
    const gstinValidation = validateGSTIN(rawGSTIN);
    
    if (!gstinValidation.valid) {
      skippedCount++;
      issues.push({
        invoiceNumber: result.invoiceNumber,
        severity: 'error',
        field: 'GSTIN',
        issue: gstinValidation.issue || 'Invalid GSTIN',
        autoFixed: false,
        originalValue: rawGSTIN
      });
      return;
    }
    
    if (rawGSTIN !== gstinValidation.sanitized) {
      autoFixedCount++;
      issues.push({
        invoiceNumber: result.invoiceNumber,
        severity: 'warning',
        field: 'GSTIN',
        issue: 'GSTIN format corrected',
        autoFixed: true,
        originalValue: rawGSTIN,
        fixedValue: gstinValidation.sanitized
      });
    }
    
    // Extract and validate date
    const rawDate = extractField(
      govtData || tallyData,
      ['invoiceDate', 'dt', 'date', 'invoice_date', 'inv_date'],
      ''
    );
    
    const dateValidation = validateDate(rawDate);
    
    if (!dateValidation.valid) {
      // Try to use current date as fallback
      const today = new Date();
      const fallbackDate = `${String(today.getDate()).padStart(2, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`;
      
      autoFixedCount++;
      issues.push({
        invoiceNumber: result.invoiceNumber,
        severity: 'warning',
        field: 'Date',
        issue: `${dateValidation.issue}, using current date`,
        autoFixed: true,
        originalValue: rawDate,
        fixedValue: fallbackDate
      });
      
      dateValidation.formatted = fallbackDate;
    }
    
    // Extract and validate amount
    const rawAmount = extractField(
      govtData || tallyData,
      ['amount', 'val', 'totalAmount', 'invoiceValue', 'total_amount', 'invoice_value', 'taxable_value'],
      0
    );
    
    const amountValidation = validateAmount(rawAmount);
    
    if (!amountValidation.valid) {
      skippedCount++;
      issues.push({
        invoiceNumber: result.invoiceNumber,
        severity: 'error',
        field: 'Amount',
        issue: amountValidation.issue || 'Invalid amount',
        autoFixed: false,
        originalValue: rawAmount
      });
      return;
    }
    
    // Extract POS (Place of Supply)
    const pos = extractField(govtData, ['pos', 'place_of_supply', 'state_code'], '00');
    
    // Build invoice object
    const invoice = {
      ctin: gstinValidation.sanitized,
      inum: result.invoiceNumber,
      dt: dateValidation.formatted,
      val: amountValidation.value,
      pos: pos.toString().padStart(2, '0'),
      rchrg: 'N',
      inv_typ: 'R',
      itc_avl: 'Y',
      rsn: getActionReason(action),
      action: getActionCode(action)
    };
    
    if (!supplierMap.has(gstinValidation.sanitized)) {
      supplierMap.set(gstinValidation.sanitized, []);
    }
    supplierMap.get(gstinValidation.sanitized)!.push(invoice);
    includedCount++;
  });
  
  // Convert to GSTN format and calculate grand total
  let grandTotal = 0;
  
  supplierMap.forEach((invoices, ctin) => {
    // Calculate total for this supplier
    const supplierTotal = invoices.reduce((sum, inv) => sum + inv.val, 0);
    grandTotal += supplierTotal;
    
    imsData.b2b.push({
      ctin,
      inv: invoices
    });
  });
  
  // Set grand totals (rounded to 2 decimals)
  imsData.gt = Math.round(grandTotal * 100) / 100;
  imsData.cur_gt = Math.round(grandTotal * 100) / 100;
  
  // Log summary
  console.log('📊 IMS JSON Generation Summary:');
  console.log(`   Total: ${results.length}`);
  console.log(`   ✅ Included: ${includedCount}`);
  console.log(`   ❌ Skipped: ${skippedCount}`);
  console.log(`   🔧 Auto-fixed: ${autoFixedCount}`);
  console.log(`   💰 Grand Total: ₹${grandTotal.toLocaleString('en-IN')}`);
  console.log(`   👥 Suppliers: ${supplierMap.size}`);
  
  if (issues.length > 0) {
    console.log(`   ⚠️ Issues: ${issues.length}`);
    console.table(issues.slice(0, 10)); // Show first 10 issues
  }
  
  return {
    json: JSON.stringify(imsData, null, 2),
    stats: {
      total: results.length,
      included: includedCount,
      skipped: skippedCount,
      autoFixed: autoFixedCount
    },
    issues
  };
}

/**
 * Generate GSTN Official IMS JSON Format
 * Format: As per GSTN IMS Offline Utility specification
 */
export function generateGSTNBulkJSON(
  results: ReconciliationResult[],
  actions: Map<string, IMSAction>,
  recipientGSTIN: string
): string {
  // Use smart generator and return just the JSON
  const result = generateGSTNBulkJSONSmart(results, actions, recipientGSTIN);
  return result.json;
}
/**
 * Helper: Get action code for GSTN
 */
function getActionCode(action: IMSAction): string {
  switch (action) {
    case 'ACCEPT': return 'ATR'; // Accept
    case 'REJECT': return 'REJ'; // Reject
    case 'PENDING': return 'PND'; // Pending
    default: return 'PND';
  }
}

/**
 * Helper: Get reason for action
 */
function getActionReason(action: IMSAction): string {
  switch (action) {
    case 'ACCEPT': return 'Verified and accepted';
    case 'REJECT': return 'Rejected after verification';
    case 'PENDING': return 'Pending verification';
    default: return '';
  }
}

/**
 * Helper: Format date for GSTN (DD-MM-YYYY)
 */
function formatDateForGSTN(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  } catch {
    return '';
  }
}

/**
 * Helper: Get current financial period (MMYYYY)
 */
function getCurrentFinancialPeriod(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  return `${month}${year}`;
}

/**
 * Bulk action handler
 */
export function handleBulkIMSAction(
  results: ReconciliationResult[],
  criteria: 'perfect' | 'partial' | 'all_recommended',
  action: IMSAction
): Map<string, IMSAction> {
  const actions = new Map<string, IMSAction>();
  
  results.forEach(result => {
    let shouldApply = false;
    
    switch (criteria) {
      case 'perfect':
        shouldApply = result.status === 'perfect';
        break;
      case 'partial':
        shouldApply = result.status === 'partial';
        break;
      case 'all_recommended':
        const recommendation = getIMSRecommendation(result);
        shouldApply = recommendation.action === action;
        break;
    }
    
    if (shouldApply) {
      actions.set(result.id, action);
    }
  });
  
  return actions;
}
