/**
 * 10K CHAOS TEST DATA - Quick version for testing
 * Run: node scripts/generate-10k-chaos.js
 */

const fs = require('fs');
const path = require('path');

const vendors = [
  'Reliance Industries Ltd', 'Relaince Industries Ltd', 'RELIANCE INDUSTRIES LTD',
  'Tata Motors Limited', 'TATA MOTORS LTD', 'Tata Motors Ltd.',
  'Infosys Technologies', 'INFOSYS TECH', 'Infosys Tech Ltd',
  'Wipro Limited', 'WIPRO LTD', 'Wipro Ltd.',
  'HDFC Bank', 'HDFC BANK LTD', 'Hdfc Bank Limited',
];

function generateGSTIN(index, chaos = false) {
  const stateCode = String(Math.floor(Math.random() * 37) + 1).padStart(2, '0');
  const pan = 'ABCDE' + String(1000 + index % 9000) + 'F';
  const gstin = `${stateCode}${pan}1Z${String.fromCharCode(65 + (index % 26))}`;
  
  if (chaos) {
    const rand = Math.random();
    if (rand < 0.05) return '';
    if (rand < 0.10) return 'PENDING';
    if (rand < 0.15) return gstin.toLowerCase();
  }
  return gstin;
}

function generateInvoiceNumber(index, chaos = false) {
  const base = String(index).padStart(5, '0');
  if (!chaos || Math.random() > 0.9) return `INV${base}`;
  
  const formats = [`INV/${base}`, `INV-${base}`, `INV ${base}`, `inv${base}`];
  return formats[Math.floor(Math.random() * formats.length)];
}

function generateDate(baseDate, chaos = false) {
  const date = new Date(baseDate);
  date.setDate(date.getDate() + Math.floor(Math.random() * 365));
  
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  
  if (!chaos || Math.random() > 0.9) return `${day}-${month}-${year}`;
  if (Math.random() < 0.05) return '31-02-2024';
  
  const formats = [
    `${day}-${month}-${year}`,
    `${month}/${day}/${String(year).slice(-2)}`,
    `${year}.${month}.${day}`,
  ];
  return formats[Math.floor(Math.random() * formats.length)];
}

function generateAmount(base, chaos = false) {
  let amount = base + (Math.random() * 100000);
  if (chaos && Math.random() < 0.1) amount += (Math.random() * 10) - 5;
  return amount.toFixed(2);
}

function generatePurchaseRegister(count) {
  const rows = [['Invoice No', 'Invoice Date', 'Vendor GSTIN', 'Vendor Name', 'Taxable Value', 'CGST', 'SGST', 'IGST', 'Total Amount']];
  
  for (let i = 1; i <= count; i++) {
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
      invoiceNo, invoiceDate, gstin, vendor,
      taxableValue.toFixed(2), cgst.toFixed(2), sgst.toFixed(2), igst.toFixed(2), totalAmount.toFixed(2)
    ]);
  }
  return rows;
}

function generateGSTR2B(count, purchaseRegister) {
  const rows = [['Invoice Number', 'Invoice Date', 'Supplier GSTIN', 'Supplier Name', 'Taxable Value', 'CGST', 'SGST', 'IGST', 'Place of Supply']];
  
  for (let i = 1; i <= count; i++) {
    const missingInRegister = Math.random() < 0.10;
    const shouldMatch = Math.random() < 0.80 && !missingInRegister;
    
    let invoiceNo, invoiceDate, gstin, vendor, taxableValue, cgst, sgst, igst;
    
    if (shouldMatch && i < purchaseRegister.length) {
      const regRow = purchaseRegister[i];
      invoiceNo = regRow[0];
      invoiceDate = regRow[1];
      gstin = regRow[2];
      vendor = regRow[3];
      taxableValue = parseFloat(regRow[4]) + (Math.random() < 0.3 ? (Math.random() * 10 - 5) : 0);
      cgst = taxableValue * 0.09;
      sgst = taxableValue * 0.09;
      igst = parseFloat(regRow[7]);
    } else {
      invoiceNo = generateInvoiceNumber(i + 10000, true);
      invoiceDate = generateDate('2024-01-01', true);
      gstin = generateGSTIN(i + 10000, true);
      vendor = vendors[i % vendors.length];
      taxableValue = parseFloat(generateAmount(10000, true));
      cgst = taxableValue * 0.09;
      sgst = taxableValue * 0.09;
      igst = Math.random() < 0.3 ? taxableValue * 0.18 : 0;
    }
    
    const pos = String(Math.floor(Math.random() * 37) + 1).padStart(2, '0');
    rows.push([
      invoiceNo, invoiceDate, gstin, vendor,
      taxableValue.toFixed(2), cgst.toFixed(2), sgst.toFixed(2), igst.toFixed(2), pos
    ]);
  }
  return rows;
}

function toCSV(rows) {
  return rows.map(row => row.join(',')).join('\n');
}

console.log('🔥 Generating 10K CHAOS TEST DATA...');

const purchaseRegister = generatePurchaseRegister(10000);
const gstr2b = generateGSTR2B(10000, purchaseRegister);

const outputDir = path.join(__dirname, '..', 'test-data');
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

fs.writeFileSync(path.join(outputDir, 'chaos-purchase-10k.csv'), toCSV(purchaseRegister));
fs.writeFileSync(path.join(outputDir, 'chaos-gstr2b-10k.csv'), toCSV(gstr2b));

console.log('✅ Files generated:');
console.log('   - test-data/chaos-purchase-10k.csv (~4MB)');
console.log('   - test-data/chaos-gstr2b-10k.csv (~4MB)');
console.log('🚀 Ready to test!');
