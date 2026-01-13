import * as XLSX from 'xlsx';
import { TallyInvoice, GSTR2BInvoice } from '@/types';

export interface ColumnMapping {
  invoiceNumber: string;
  invoiceDate: string;
  vendorGSTIN: string;
  vendorName: string;
  taxableValue: string;
  cgst: string;
  sgst: string;
  igst: string;
  totalTax?: string;
  totalAmount?: string;
}

export function parseExcelFile(file: File): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet);
        resolve(jsonData);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(reader.error);
    reader.readAsBinaryString(file);
  });
}

export function getExcelHeaders(file: File): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
        const headers = (jsonData[0] as string[]) || [];
        resolve(headers);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(reader.error);
    reader.readAsBinaryString(file);
  });
}

export function mapDataToTallyInvoices(
  rawData: any[],
  mapping: ColumnMapping
): TallyInvoice[] {
  return rawData.map((row) => {
    const taxableValue = parseFloat(row[mapping.taxableValue]) || 0;
    const cgst = parseFloat(row[mapping.cgst]) || 0;
    const sgst = parseFloat(row[mapping.sgst]) || 0;
    const igst = parseFloat(row[mapping.igst]) || 0;
    const totalTax = mapping.totalTax 
      ? parseFloat(row[mapping.totalTax]) || (cgst + sgst + igst)
      : cgst + sgst + igst;
    const totalAmount = mapping.totalAmount
      ? parseFloat(row[mapping.totalAmount]) || (taxableValue + totalTax)
      : taxableValue + totalTax;

    return {
      invoiceNumber: String(row[mapping.invoiceNumber] || ''),
      invoiceDate: String(row[mapping.invoiceDate] || ''),
      vendorGSTIN: String(row[mapping.vendorGSTIN] || ''),
      vendorName: String(row[mapping.vendorName] || ''),
      taxableValue,
      cgst,
      sgst,
      igst,
      totalTax,
      totalAmount,
    };
  });
}

export function mapDataToGSTR2B(
  rawData: any[],
  mapping: ColumnMapping & { pos?: string }
): GSTR2BInvoice[] {
  return rawData.map((row) => {
    const taxableValue = parseFloat(row[mapping.taxableValue]) || 0;
    const cgst = parseFloat(row[mapping.cgst]) || 0;
    const sgst = parseFloat(row[mapping.sgst]) || 0;
    const igst = parseFloat(row[mapping.igst]) || 0;
    const totalTax = mapping.totalTax 
      ? parseFloat(row[mapping.totalTax]) || (cgst + sgst + igst)
      : cgst + sgst + igst;

    return {
      invoiceNumber: String(row[mapping.invoiceNumber] || ''),
      invoiceDate: String(row[mapping.invoiceDate] || ''),
      supplierGSTIN: String(row[mapping.vendorGSTIN] || ''),
      supplierName: String(row[mapping.vendorName] || ''),
      taxableValue,
      cgst,
      sgst,
      igst,
      totalTax,
      pos: mapping.pos ? String(row[mapping.pos] || '') : '',
    };
  });
}
