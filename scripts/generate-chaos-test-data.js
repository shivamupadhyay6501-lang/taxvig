/**
 * CHAOS TEST DATA GENERATOR
 * Generates 50k rows of messy, real-world GST data to stress-test TaxVig
 * 
 * Run: node scripts/generate-chaos-test-data.js
 */

const fs = require('fs');
const path = require('path');

// Vendor names with typos
const vendors = [
  'Reliance Industries Ltd', 'Relaince Industries Ltd', 'RELIANCE INDUSTRIES LTD',
  'Tata Motors Limited', 'TATA MOTORS LTD', 'Tata Motors Ltd.',
  'Infosys Technologies', 'INFOSYS TECH', 'Infosys Tech Ltd',
  'Wipro Limited', 'WIPRO LTD', 'Wipro Ltd.',
  'HDFC Bank', 'HDFC BANK LTD', 'Hdfc Bank Limited',
  'ICICI Bank', 'Icici Bank Ltd', 'ICICI BANK LIMITED',
  'Bharti Airtel', 'BHARTI AIRTEL LTD', 'Airtel India',
  'Maruti Suzuki', 'MARUTI SUZUKI INDIA', 'Maruti Suzuki Ltd',
  'Asian Paints', 'ASIAN PAINTS LTD', 'Asian Paints Limited',
  'Hindustan Unilever', 'HUL', 'HINDUSTAN UNILEVER LTD'
];

// GSTIN generator with chaos
function generateGSTIN(index, chaos = false) {
  const stateCode = String(Math.floor(Math.random() * 37) + 1).padStart(2, '0');
  const pan = 'ABCDE' + String(1000 + index % 9000) + 'F';
  const entity = '1';
  const z = 'Z';
  const checksum = String.fromCharCode(65 + (index % 26));
  
  const gstin = `${stateCode}${pan}${entity}${z}${checksum}`;
  
  if (chaos) {
    const rand = Math.random();
    if (rand < 0.05) return ''; // 5% blank
    if (rand < 0.10) return 'PENDING'; // 5% pending
    if (rand < 0.15) return 'URD'; // 5% URD
    if (rand < 0.20) return gstin.toLowerCase(); // 5% lowercase
  }
  
  return gstin;
}

// Invoice number chaos
function generateInvoiceNumber(index, chaos = false) {
  const base = String(index).padStart(5, '0');
  
  if (!chaos || Math.random() > 0.9) {
    return `INV${base}`;
  }
  
  const formats = [
    `INV/${base}`,
    `INV-${base}`,
    `INV ${base}`,
    `INV${base}`,
    `I.N.V/${base}`,
    `INV-202-21/${base}`,
    `inv${base}`, // lowercase
    `INV00${base}`, // extra zeros
  ];
  
  return formats[Math.floor(Math.random() * formats.length)];
}

// Date chaos
function generateDate(baseDate, chaos = false) {
  const date = new Date(baseDate);
  date.setDate(date.getDate() + Math.floor(Math.random() * 365));
  
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const shortYear = String(year).slice(-2);
  
  if (!chaos || Math.random() > 0.9) {
    return `${day}-${month}-${year}`;
  }
  
  // Invalid date 5% of time
  if (Math.random() < 0.05) {
    return '31-02-2024';
  }
  
  const formats = [
    `${day}-${month}-${year}`,
    `${month}/${day}/${shortYear}`,
    `${year}.${month}.${day}`,
    `${day}-${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][date.getMonth()]}-${shortYear}`,
  ];
  
  return formats[Math.floor(Math.random() * formats.length)];
}

// Amount with chaos
function generateAmount(base, chaos = false) {
  let amount = base + (Math.random() * 100000);
  
  if (chaos && Math.random() < 0.1) {
    // Add small difference
    amount += (Math.random() * 10) - 5;
  }
  
  // Format with commas sometimes
  if (chaos && Math.random() < 0.1) {
    return `"${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}"`;
  }
  
  return amount.toFixed(2);
}

// Generate Purchase Register (Tally)
function generatePurchaseRegister(count) {
  const rows = [];
  rows.push(['Invoice No', 'Invoice Date', 'Vendor GSTIN', 'Vendor Name', 'Taxable Value', 'CGST', 'SGST', 'IGST', 'Total Amount']);
  
  for (let i = 1; i <= count; i++) {
    // 10% missing in 2B (will be in register but not portal)
    const missingIn2B = Math.random() < 0.10;
    
    // 10% duplicate entries
    const isDuplicate = Math.random() < 0.10 && i > 100;
    const invoiceIndex = isDuplicate ? i - Math.floor(Math.random() * 100) : i;
    
    const invoiceNo = generateInvoiceNumber(invoiceIndex, true);
    const invoiceDate = generateDate('2024-01-01', true);
    const gstin = generateGSTIN(invoiceIndex, true);
    const vendor = vendors[invoiceIndex % vendors.length];
    const taxableValue = parseFloat(generateAmount(10000, true));
    const cgst = taxableValue * 0.09;
    const sgst = taxableValue * 0.09;
    const igst = Math.random() < 0.3 ? taxableValue * 0.18 : 0;
    const totalAmount = taxableValue + cgst + sgst + igst;
    
    rows.push([
      invoiceNo,
      invoiceDate,
      gstin,
      vendor,
      taxableValue.toFixed(2),
      cgst.toFixed(2),
      sgst.toFixed(2),
      igst.toFixed(2),
      totalAmount.toFixed(2)
    ]);
  }
  
  return rows;
}

// Generate GSTR-2B (Portal)
function generateGSTR2B(count, purchaseRegister) {
  const rows = [];
  rows.push(['Invoice Number', 'Invoice Date', 'Supplier GSTIN', 'Supplier Name', 'Taxable Value', 'CGST', 'SGST', 'IGST', 'Place of Supply']);
  
  for (let i = 1; i <= count; i++) {
    // 10% missing in register (will be in portal but not books)
    const missingInRegister = Math.random() < 0.10;
    
    // 80% should match with register (with chaos)
    const shouldMatch = Math.random() < 0.80 && !missingInRegister;
    
    let invoiceNo, invoiceDate, gstin, vendor, taxableValue, cgst, sgst, igst;
    
    if (shouldMatch && i < purchaseRegister.length) {
      // Match with register but add chaos
      const regRow = purchaseRegister[i];
      invoiceNo = regRow[0];
      invoiceDate = regRow[1];
      gstin = regRow[2];
      vendor = regRow[3];
      
      // Add small amount differences
      taxableValue = parseFloat(regRow[4]) + (Math.random() < 0.3 ? (Math.random() * 10 - 5) : 0);
      cgst = taxableValue * 0.09;
      sgst = taxableValue * 0.09;
      igst = parseFloat(regRow[7]);
    } else {
      // Generate new entry
      invoiceNo = generateInvoiceNumber(i + 50000, true);
      invoiceDate = generateDate('2024-01-01', true);
      gstin = generateGSTIN(i + 50000, true);
      vendor = vendors[i % vendors.length];
      taxableValue = parseFloat(generateAmount(10000, true));
      cgst = taxableValue * 0.09;
      sgst = taxableValue * 0.09;
      igst = Math.random() < 0.3 ? taxableValue * 0.18 : 0;
    }
    
    const pos = String(Math.floor(Math.random() * 37) + 1).padStart(2, '0');
    
    rows.push([
      invoiceNo,
      invoiceDate,
      gstin,
      vendor,
      taxableValue.toFixed(2),
      cgst.toFixed(2),
      sgst.toFixed(2),
      igst.toFixed(2),
      pos
    ]);
  }
  
  return rows;
}

// Convert to CSV
function toCSV(rows) {
  return rows.map(row => row.join(',')).join('\n');
}

// Generate files
console.log('🔥 Generating CHAOS TEST DATA...');
console.log('📊 50,000 rows each with maximum messiness');

const purchaseRegister = generatePurchaseRegister(50000);
const gstr2b = generateGSTR2B(50000, purchaseRegister);

const outputDir = path.join(__dirname, '..', 'test-data');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

fs.writeFileSync(
  path.join(outputDir, 'chaos-purchase-register-50k.csv'),
  toCSV(purchaseRegister)
);

fs.writeFileSync(
  path.join(outputDir, 'chaos-gstr2b-50k.csv'),
  toCSV(gstr2b)
);

console.log('✅ Files generated:');
console.log('   - test-data/chaos-purchase-register-50k.csv');
console.log('   - test-data/chaos-gstr2b-50k.csv');
console.log('');
console.log('🎯 Chaos Features:');
console.log('   ✓ Invoice number variations (INV/001, INV-001, inv001)');
console.log('   ✓ Date format chaos (DD-MM-YYYY, MM/DD/YY, etc.)');
console.log('   ✓ Amount differences (₹0.01 to ₹9.99)');
console.log('   ✓ GSTIN gaps (blank, PENDING, URD, lowercase)');
console.log('   ✓ 10% Missing in 2B');
console.log('   ✓ 10% Missing in Register');
console.log('   ✓ 10% Duplicate entries');
console.log('   ✓ Vendor name typos');
console.log('   ✓ Invalid dates (31-02-2024)');
console.log('');
console.log('📈 File sizes: ~20MB total');
console.log('🚀 Ready to stress-test TaxVig!');
