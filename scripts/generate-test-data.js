/**
 * Generate realistic test data for TaxVig
 * Creates Purchase Register and GSTR-2B Excel files with intentional mismatches
 */

const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// Sample vendor data
const vendors = [
  { name: 'ABC Suppliers Pvt Ltd', gstin: '09AABCU9603R1ZN', state: '09' },
  { name: 'XYZ Industries Ltd', gstin: '27AADCS1234M1Z5', state: '27' },
  { name: 'Tech Solutions India', gstin: '29AAFCT1234Q1Z3', state: '29' },
  { name: 'Global Traders', gstin: '06AAGCG1234R1ZK', state: '06' },
  { name: 'Prime Enterprises', gstin: '24AAHCP1234M1ZP', state: '24' },
  { name: 'Metro Supplies Co', gstin: '07AAJCM1234N1Z2', state: '07' },
  { name: 'Elite Manufacturing', gstin: '19AAKCE1234P1ZV', state: '19' },
  { name: 'Smart Systems Pvt Ltd', gstin: '36AALCS1234Q1ZX', state: '36' },
  { name: 'Mega Corp India', gstin: '33AAMCM1234R1Z9', state: '33' },
  { name: 'Quality Products Ltd', gstin: '22AANCP1234M1ZA', state: '22' },
];

// Buyer GSTIN (will be most common in purchase register)
const buyerGSTIN = '09AABCU9603R1ZN';
const buyerName = 'ABC Suppliers Pvt Ltd';

// Generate random date in 2024
function randomDate(start, end) {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().split('T')[0];
}

// Generate invoice number
function generateInvoiceNo(index, prefix = 'INV') {
  return `${prefix}/${String(index).padStart(6, '0')}`;
}

// Generate random amount
function randomAmount(min, max) {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

// Calculate GST
function calculateGST(taxableValue, gstRate, isInterstate) {
  const gst = (taxableValue * gstRate) / 100;
  if (isInterstate) {
    return { cgst: 0, sgst: 0, igst: gst };
  } else {
    return { cgst: gst / 2, sgst: gst / 2, igst: 0 };
  }
}

// Generate Purchase Register (Tally format)
function generatePurchaseRegister(count) {
  const data = [];
  const startDate = new Date('2024-01-01');
  const endDate = new Date('2024-01-31');

  for (let i = 1; i <= count; i++) {
    const vendor = vendors[Math.floor(Math.random() * vendors.length)];
    const taxableValue = randomAmount(5000, 500000);
    const gstRate = [5, 12, 18, 28][Math.floor(Math.random() * 4)];
    const isInterstate = vendor.state !== '09'; // Buyer is in state 09
    const gst = calculateGST(taxableValue, gstRate, isInterstate);

    data.push({
      'Vch No': generateInvoiceNo(i, 'VCH'),
      'Date': randomDate(startDate, endDate),
      'Party GSTIN': vendor.gstin,
      'Party Name': vendor.name,
      'Taxable Value': taxableValue,
      'CGST Amt': gst.cgst,
      'SGST Amt': gst.sgst,
      'IGST Amt': gst.igst,
      'Total Amount': taxableValue + gst.cgst + gst.sgst + gst.igst,
    });
  }

  return data;
}

// Generate GSTR-2B (with intentional mismatches)
function generateGSTR2B(purchaseRegister, mismatchRate = 0.15) {
  const data = [];
  
  purchaseRegister.forEach((invoice, index) => {
    const random = Math.random();
    
    // 10% missing in portal (vendor didn't file)
    if (random < 0.10) {
      return; // Skip this invoice
    }
    
    // 5% amount mismatch
    const hasAmountMismatch = random > 0.10 && random < 0.15;
    const taxableValue = hasAmountMismatch 
      ? invoice['Taxable Value'] * (0.95 + Math.random() * 0.1) // ±5% difference
      : invoice['Taxable Value'];
    
    // Recalculate GST
    const gstRate = invoice['IGST Amt'] > 0 
      ? Math.round((invoice['IGST Amt'] / invoice['Taxable Value']) * 100)
      : Math.round(((invoice['CGST Amt'] + invoice['SGST Amt']) / invoice['Taxable Value']) * 100);
    
    const isInterstate = invoice['IGST Amt'] > 0;
    const gst = calculateGST(taxableValue, gstRate, isInterstate);
    
    // 3% date mismatch (off by 1-2 days)
    const hasDateMismatch = random > 0.15 && random < 0.18;
    let invoiceDate = invoice['Date'];
    if (hasDateMismatch) {
      const date = new Date(invoiceDate);
      date.setDate(date.getDate() + (Math.random() > 0.5 ? 1 : -1));
      invoiceDate = date.toISOString().split('T')[0];
    }

    data.push({
      'Invoice Number': invoice['Vch No'],
      'Invoice Date': invoiceDate,
      'Supplier GSTIN': invoice['Party GSTIN'],
      'Supplier Name': invoice['Party Name'],
      'Taxable Value': taxableValue,
      'CGST': gst.cgst,
      'SGST': gst.sgst,
      'IGST': gst.igst,
      'Place of Supply': invoice['Party GSTIN'].substring(0, 2),
    });
  });

  // Add 5% extra invoices (missing in books)
  const extraCount = Math.floor(purchaseRegister.length * 0.05);
  for (let i = 0; i < extraCount; i++) {
    const vendor = vendors[Math.floor(Math.random() * vendors.length)];
    const taxableValue = randomAmount(5000, 500000);
    const gstRate = [5, 12, 18, 28][Math.floor(Math.random() * 4)];
    const isInterstate = vendor.state !== '09';
    const gst = calculateGST(taxableValue, gstRate, isInterstate);

    data.push({
      'Invoice Number': generateInvoiceNo(purchaseRegister.length + i + 1, 'EXT'),
      'Invoice Date': randomDate(new Date('2024-01-01'), new Date('2024-01-31')),
      'Supplier GSTIN': vendor.gstin,
      'Supplier Name': vendor.name,
      'Taxable Value': taxableValue,
      'CGST': gst.cgst,
      'SGST': gst.sgst,
      'IGST': gst.igst,
      'Place of Supply': vendor.state,
    });
  }

  return data;
}

// Create Excel file
function createExcelFile(data, filename) {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  
  const outputDir = path.join(__dirname, '..', 'test-data');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  const filepath = path.join(outputDir, filename);
  XLSX.writeFile(wb, filepath);
  console.log(`✅ Created: ${filename}`);
}

// Generate all test files
function generateAllTestFiles() {
  console.log('🚀 Generating test data files...\n');

  const sizes = [
    { count: 200, label: '200' },
    { count: 500, label: '500' },
    { count: 1000, label: '1K' },
    { count: 5000, label: '5K' },
    { count: 10000, label: '10K' },
    { count: 50000, label: '50K' },
  ];

  sizes.forEach(({ count, label }) => {
    console.log(`\n📊 Generating ${label} invoices...`);
    
    // Generate Purchase Register
    const purchaseRegister = generatePurchaseRegister(count);
    createExcelFile(purchaseRegister, `Purchase_Register_${label}.xlsx`);
    
    // Generate GSTR-2B with mismatches
    const gstr2b = generateGSTR2B(purchaseRegister);
    createExcelFile(gstr2b, `GSTR2B_${label}.xlsx`);
    
    console.log(`   Purchase Register: ${purchaseRegister.length} invoices`);
    console.log(`   GSTR-2B: ${gstr2b.length} invoices`);
    console.log(`   Expected mismatches: ~${Math.round(count * 0.15)}`);
  });

  console.log('\n✅ All test files generated in /test-data folder!');
  console.log('\n📝 Mismatch Types:');
  console.log('   - 10% Missing in Portal (vendor didn\'t file)');
  console.log('   - 5% Amount Mismatches (±5% difference)');
  console.log('   - 3% Date Mismatches (off by 1-2 days)');
  console.log('   - 5% Missing in Books (extra in GSTR-2B)');
  console.log('\n⚠️  Note: 50K file may take 30-60 seconds to generate');
}

// Run generator
generateAllTestFiles();
