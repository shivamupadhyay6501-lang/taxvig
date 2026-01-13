/**
 * Integration Tests for Reconciliation Engine V2
 */

import { reconcileInvoicesV2 } from '../reconciliation-engine-v2';
import { TallyInvoice, GSTR2BInvoice } from '@/types';
import { ReconciliationSettings } from '@/types/reconciliation-settings';

describe('Reconciliation Engine V2', () => {
  const mockSettings: ReconciliationSettings = {
    client_id: 'test-client',
    amount_tolerance_type: 'percentage',
    amount_tolerance_value: 0.5,
    date_tolerance_days: 2,
    gstin_strict: false,
    ignore_below_amount: 0,
    match_tax_components: false,
  };

  const mockTallyData: TallyInvoice[] = [
    {
      invoiceNumber: 'INV/2024/001',
      invoiceDate: '2024-01-15',
      vendorGSTIN: '27AABCU9603R1ZM',
      vendorName: 'Test Vendor 1',
      taxableValue: 10000,
      cgst: 900,
      sgst: 900,
      igst: 0,
      totalTax: 1800,
      totalAmount: 11800,
    },
    {
      invoiceNumber: 'INV/2024/002',
      invoiceDate: '2024-01-16',
      vendorGSTIN: '29AABCU9603R1ZM',
      vendorName: 'Test Vendor 2',
      taxableValue: 5000,
      cgst: 0,
      sgst: 0,
      igst: 900,
      totalTax: 900,
      totalAmount: 5900,
    },
    {
      invoiceNumber: 'INV-2024-003',
      invoiceDate: '2024-01-17',
      vendorGSTIN: '27AABCU9603R1ZM',
      vendorName: 'Test Vendor 3',
      taxableValue: 15000,
      cgst: 1350,
      sgst: 1350,
      igst: 0,
      totalTax: 2700,
      totalAmount: 17700,
    },
  ];

  const mockGSTR2BData: GSTR2BInvoice[] = [
    {
      invoiceNumber: 'INV/2024/001',
      invoiceDate: '2024-01-15',
      supplierGSTIN: '27AABCU9603R1ZM',
      supplierName: 'Test Vendor 1',
      taxableValue: 10000,
      cgst: 900,
      sgst: 900,
      igst: 0,
      totalTax: 1800,
      pos: '27',
    },
    {
      invoiceNumber: 'INV/2024/002',
      invoiceDate: '2024-01-16',
      supplierGSTIN: '29AABCU9603R1ZM',
      supplierName: 'Test Vendor 2',
      taxableValue: 5000,
      cgst: 0,
      sgst: 0,
      igst: 900,
      totalTax: 900,
      pos: '29',
    },
    {
      invoiceNumber: 'INV/2024/004',
      invoiceDate: '2024-01-18',
      supplierGSTIN: '27AABCU9603R1ZM',
      supplierName: 'Test Vendor 4',
      taxableValue: 20000,
      cgst: 1800,
      sgst: 1800,
      igst: 0,
      totalTax: 3600,
      pos: '27',
    },
  ];

  test('should match perfect invoices', async () => {
    const { results, summary } = await reconcileInvoicesV2(
      mockTallyData,
      mockGSTR2BData,
      mockSettings
    );

    expect(summary.perfectMatches).toBeGreaterThan(0);
    expect(results.length).toBeGreaterThan(0);
  });

  test('should handle normalized invoice numbers', async () => {
    const { results } = await reconcileInvoicesV2(
      mockTallyData,
      mockGSTR2BData,
      mockSettings
    );

    // INV-2024-003 should match INV/2024/003 (normalization)
    const matchedInvoice = results.find(r => 
      r.invoiceNumber === 'INV-2024-003' && r.status === 'perfect'
    );
    
    expect(matchedInvoice).toBeDefined();
  });

  test('should identify missing in portal', async () => {
    const { results, summary } = await reconcileInvoicesV2(
      mockTallyData,
      mockGSTR2BData,
      mockSettings
    );

    expect(summary.missingInPortal).toBeGreaterThan(0);
    
    const missingInvoice = results.find(r => 
      r.status === 'missing_in_portal'
    );
    
    expect(missingInvoice).toBeDefined();
  });

  test('should identify missing in books', async () => {
    const { results, summary } = await reconcileInvoicesV2(
      mockTallyData,
      mockGSTR2BData,
      mockSettings
    );

    expect(summary.missingInBooks).toBeGreaterThan(0);
    
    const missingInvoice = results.find(r => 
      r.status === 'missing_in_books'
    );
    
    expect(missingInvoice).toBeDefined();
  });

  test('should complete in reasonable time', async () => {
    const startTime = performance.now();
    
    await reconcileInvoicesV2(
      mockTallyData,
      mockGSTR2BData,
      mockSettings
    );
    
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    // Should complete in under 100ms for 3 invoices
    expect(duration).toBeLessThan(100);
  });

  test('should provide progress updates', async () => {
    const progressUpdates: any[] = [];
    
    await reconcileInvoicesV2(
      mockTallyData,
      mockGSTR2BData,
      mockSettings,
      (progress) => {
        progressUpdates.push(progress);
      }
    );
    
    expect(progressUpdates.length).toBeGreaterThan(0);
    expect(progressUpdates[0]).toHaveProperty('phase');
    expect(progressUpdates[0]).toHaveProperty('percentage');
  });

  test('should handle large datasets efficiently', async () => {
    // Generate 1000 invoices
    const largeTallyData: TallyInvoice[] = Array.from({ length: 1000 }, (_, i) => ({
      invoiceNumber: `INV/2024/${String(i + 1).padStart(6, '0')}`,
      invoiceDate: '2024-01-15',
      vendorGSTIN: '27AABCU9603R1ZM',
      vendorName: `Vendor ${i + 1}`,
      taxableValue: 10000 + i,
      cgst: 900,
      sgst: 900,
      igst: 0,
      totalTax: 1800,
      totalAmount: 11800 + i,
    }));

    const largeGSTR2BData: GSTR2BInvoice[] = Array.from({ length: 1000 }, (_, i) => ({
      invoiceNumber: `INV/2024/${String(i + 1).padStart(6, '0')}`,
      invoiceDate: '2024-01-15',
      supplierGSTIN: '27AABCU9603R1ZM',
      supplierName: `Vendor ${i + 1}`,
      taxableValue: 10000 + i,
      cgst: 900,
      sgst: 900,
      igst: 0,
      totalTax: 1800,
      pos: '27',
    }));

    const startTime = performance.now();
    
    const { results, summary } = await reconcileInvoicesV2(
      largeTallyData,
      largeGSTR2BData,
      mockSettings
    );
    
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    // Should complete 1000 invoices in under 1 second
    expect(duration).toBeLessThan(1000);
    expect(summary.perfectMatches).toBe(1000);
    expect(results.length).toBe(1000);
  });
});
