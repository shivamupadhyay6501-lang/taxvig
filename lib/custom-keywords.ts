/**
 * Custom Keywords System
 * Allows users to add their own column name mappings
 */

import { MAPPING_DICTIONARY } from './column-mapper';

export interface CustomKeyword {
  id?: string;
  user_id: string;
  keyword: string;
  mapped_to: string;
  created_at?: string;
}

/**
 * Load user's custom keywords
 */
export async function loadCustomKeywords(userId: string): Promise<CustomKeyword[]> {
  try {
    const response = await fetch('/api/custom-keywords');
    
    if (!response.ok) {
      console.warn('Failed to load custom keywords, using defaults');
      return [];
    }
    
    const data = await response.json();
    return data.keywords || [];
  } catch (error) {
    console.error('Error loading custom keywords:', error);
    return [];
  }
}

/**
 * Add custom keyword
 */
export async function addCustomKeyword(
  userId: string,
  fieldName: string,
  customKeyword: string
): Promise<boolean> {
  try {
    const response = await fetch('/api/custom-keywords', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        keyword: customKeyword.toLowerCase().trim(),
        mapped_to: fieldName,
      }),
    });
    
    if (!response.ok) throw new Error('Failed to add custom keyword');
    return true;
  } catch (error) {
    console.error('Error adding custom keyword:', error);
    return false;
  }
}

/**
 * Delete custom keyword
 */
export async function deleteCustomKeyword(keywordId: string): Promise<boolean> {
  try {
    const response = await fetch(`/api/custom-keywords/${keywordId}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) throw new Error('Failed to delete custom keyword');
    return true;
  } catch (error) {
    console.error('Error deleting custom keyword:', error);
    return false;
  }
}

/**
 * Get enhanced mapping dictionary with user's custom keywords
 */
export function getEnhancedMappingDictionary(
  customKeywords: CustomKeyword[]
): typeof MAPPING_DICTIONARY {
  const enhanced = { ...MAPPING_DICTIONARY };
  
  // Add custom keywords to their respective fields
  customKeywords.forEach(({ mapped_to, keyword }) => {
    if (enhanced[mapped_to]) {
      // Add custom keyword if not already present
      const kw = keyword.toLowerCase().trim();
      if (!enhanced[mapped_to].includes(kw)) {
        enhanced[mapped_to] = [...enhanced[mapped_to], kw];
      }
    }
  });
  
  return enhanced;
}

/**
 * Get all available fields for custom keyword mapping
 */
export function getAvailableFields(): Array<{ value: string; label: string }> {
  return [
    { value: 'invoice_no', label: 'Invoice Number' },
    { value: 'invoice_date', label: 'Invoice Date' },
    { value: 'vendor_gstin', label: 'Vendor GSTIN' },
    { value: 'vendor_name', label: 'Vendor Name' },
    { value: 'taxable_value', label: 'Taxable Value' },
    { value: 'cgst', label: 'CGST Amount' },
    { value: 'sgst', label: 'SGST Amount' },
    { value: 'igst', label: 'IGST Amount' },
    { value: 'total_tax', label: 'Total Tax' },
    { value: 'total_amount', label: 'Total Amount' },
    { value: 'pos', label: 'Place of Supply' },
  ];
}
