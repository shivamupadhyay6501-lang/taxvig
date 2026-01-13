/**
 * GSTIN Auto-Detection System
 * Automatically identifies client from uploaded Excel file
 */

import { getCurrentFinancialYear } from './financial-year';

export interface DetectedClient {
  gstin: string;
  existingClient?: {
    id: string;
    legal_name: string;
    gstin: string;
  };
  isNew: boolean;
  suggestedName?: string;
}

/**
 * Validate GSTIN format (15 characters)
 */
export function isValidGSTIN(gstin: string): boolean {
  if (!gstin) return false;
  const cleaned = String(gstin).trim().toUpperCase();
  // GSTIN format: 2 digits + 10 alphanumeric + 1 digit + 1 letter + 1 alphanumeric
  const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return gstinRegex.test(cleaned);
}

/**
 * Extract unique GSTINs from Excel data
 */
export function extractGSTINsFromData(
  rawData: any[],
  gstinColumnName: string
): string[] {
  const gstins = new Set<string>();
  
  rawData.forEach(row => {
    const gstin = String(row[gstinColumnName] || '').trim().toUpperCase();
    if (isValidGSTIN(gstin)) {
      gstins.add(gstin);
    }
  });
  
  return Array.from(gstins);
}

/**
 * Auto-detect client from Excel file
 * Returns the most common GSTIN in the file
 */
export function detectPrimaryGSTIN(
  rawData: any[],
  gstinColumnName: string
): string | null {
  const gstinCounts = new Map<string, number>();
  
  rawData.forEach(row => {
    const gstin = String(row[gstinColumnName] || '').trim().toUpperCase();
    if (isValidGSTIN(gstin)) {
      gstinCounts.set(gstin, (gstinCounts.get(gstin) || 0) + 1);
    }
  });
  
  if (gstinCounts.size === 0) return null;
  
  // Return the most frequent GSTIN (usually the buyer/client GSTIN)
  let maxCount = 0;
  let primaryGSTIN = '';
  
  gstinCounts.forEach((count, gstin) => {
    if (count > maxCount) {
      maxCount = count;
      primaryGSTIN = gstin;
    }
  });
  
  return primaryGSTIN || null;
}

/**
 * Check if GSTIN exists in user's clients
 */
export async function findClientByGSTIN(
  userId: string,
  gstin: string
): Promise<{ id: string; legal_name: string; gstin: string } | null> {
  try {
    const response = await fetch(`/api/clients/find-by-gstin?gstin=${encodeURIComponent(gstin.toUpperCase())}`);
    
    if (!response.ok) {
      if (response.status === 404) return null;
      console.warn('Failed to find client by GSTIN');
      return null;
    }
    
    const data = await response.json();
    return data.client || null;
  } catch (error) {
    console.error('Error finding client by GSTIN:', error);
    return null;
  }
}

/**
 * Auto-detect client from uploaded file
 */
export async function autoDetectClient(
  userId: string,
  rawData: any[],
  gstinColumnName: string
): Promise<DetectedClient | null> {
  // Extract primary GSTIN from file
  const primaryGSTIN = detectPrimaryGSTIN(rawData, gstinColumnName);
  
  if (!primaryGSTIN) {
    return null;
  }
  
  // Check if client exists
  const existingClient = await findClientByGSTIN(userId, primaryGSTIN);
  
  return {
    gstin: primaryGSTIN,
    existingClient: existingClient || undefined,
    isNew: !existingClient,
    suggestedName: existingClient?.legal_name,
  };
}

/**
 * Auto-create new client from detected GSTIN
 */
export async function autoCreateClient(
  userId: string,
  gstin: string,
  legalName: string,
  financialYear?: string
): Promise<{ id: string; gstin: string; legal_name: string } | null> {
  try {
    const fy = financialYear || getCurrentFinancialYear();
    
    const response = await fetch('/api/clients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gstin: gstin.toUpperCase(),
        legal_name: legalName,
        financial_year: fy,
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('Failed to create client:', errorData);
      return null;
    }
    
    const data = await response.json();
    return data.client || null;
  } catch (error) {
    console.error('Error auto-creating client:', error);
    return null;
  }
}

/**
 * Smart client detection with multiple GSTINs
 * For files with multiple vendors, detect the buyer GSTIN
 */
export function detectBuyerGSTIN(
  rawData: any[],
  gstinColumnName: string,
  knownSupplierGSTINs?: string[]
): string | null {
  const allGSTINs = extractGSTINsFromData(rawData, gstinColumnName);
  
  // If only one GSTIN, that's the client
  if (allGSTINs.length === 1) {
    return allGSTINs[0];
  }
  
  // Filter out known supplier GSTINs
  if (knownSupplierGSTINs && knownSupplierGSTINs.length > 0) {
    const buyerGSTINs = allGSTINs.filter(
      gstin => !knownSupplierGSTINs.includes(gstin)
    );
    if (buyerGSTINs.length === 1) {
      return buyerGSTINs[0];
    }
  }
  
  // Return most frequent GSTIN
  return detectPrimaryGSTIN(rawData, gstinColumnName);
}
