/**
 * Generate TALLY-STYLE CHAOS test data
 * This mimics the exact mess that Tally exports create
 */

const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// Real company names
const REAL_VENDORS = [
  { name: 'TATA STEEL LIMITED', gstin: '24AAACT2727Q1ZV' },
  { name: 'RELIANCE INDUSTRIES LTD', gstin: '27AAACR5055K1Z7' },
  { name: 'INFOSYS LIMITED', gstin: '29AAACI1681G1ZA' },
  { name: 'WIPRO LIMITED', gstin: '29AAACW3775F1ZT' },
  { name: 'MAHINDRA & MAHINDRA LTD', gstin: '27AAACM1234E1Z5' },
  { name: 'BHARTI AIRTEL LIMITED', gstin: '07AAACB2894M1Z0' },
  { name: 'HDFC BANK LIMITED', gstin: '27AAACH6188F1ZW' },
  { name: 'ICICI BANK LIMITED', gstin: '27AAACI1681G1Z8' },
  { name: 'STATE BANK OF INDIA', gstin: '27AAACS3938M1ZX' },
  { name: 'LARSEN & TOUBRO LIMITED', gstin: '27AAACL0287E1ZY' },
];

// Generate Tally-style invoice numbers
function generateTallyInvoiceNumber(index) {
  const formats = [
    `VCH/${String(index).padStart(6, '0')}`,
    `INV-${String(index).padStart(5, '0')}`,
    `RJ/24/${String(index).padStart(3, '0')}`,
    `PI/${2024}/${String(index).padStart(4, '0')}`,
    String(index).padStart(6, '0'), // Just numbers
  ];
  return formats[index % formats.length];
}

// Generate Tally-style dates (DD-Mon-YY format)
function generateTallyDate(index) {
  const startDate = new Date('2024-04-01');
  const daysToAdd = Math.floor(index / 10);
  const date = new Date(startDate);
  date.setDate(date.getDate() + daysToAdd);
  
  const day = String(date.getDate()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getMonth()];
  const year = String(date.getFullYear()).slice(-2);
  
  return `${day}-${month}-${year}`;
}

// Generate amounts
function generateAmount(index) {
  const baseAmounts = [10000, 25000, 50000, 75000, 100000, 150000, 200000, 500000];
  const base = baseAmounts[index % baseAmounts.length];
  const variation = Math.random() * 0.2 - 0.1;
  return Math.round(base * (1 + variation));
}

// Generate Tally Purchase Register with CHAOS
function generateTallyPurchaseRegister(count = 100) {
  const data = [];
  
  // CHAOS 1: Add company header rows (first 4 rows)
  data.push({
    'Date': 'ABC ENTERPRISES PVT LTD',
    'Particulars': '',
    'Vch Type': '',
    'Vch No.': '',
    'Party Name': '',
    'Party GSTIN': '',
    'Taxable Value': '',
    'CGST': '',
    'SGST': '',
    'IGST': '',
    'Total': '',
  });
  
  data.push({
    'Date': '123, Business Park, Mumbai - 400001',
    'Particulars': '',
    'Vch Type': '',
    'Vch No.': '',
    'Party Name': '',
    'Party GSTIN': '',
    'Taxable Value': '',
    'CGST': '',
    'SGST': '',
    'IGST': '',
    'Total': '',
  });
  
  data.push({
    'Date': 'Purchase Register',
    'Particulars': 'Period: Apr-2024 to Mar-2025',
    'Vch Type': '',
    'Vch No.': '',
    'Party Name': '',
    'Party GSTIN': '',
    'Taxable Value': '',
    'CGST': '',
    'SGST': '',
    'IGST': '',
    'Total': '',
  });
  
  data.push({}); // Empty row
  
  // CHAOS 2: Add actual data with various voucher types
  for (let i = 0; i < count; i++) {
    const vendor = REAL_VENDORS[i % REAL_VENDORS.length];
    const taxableValue = generateAmount(i);
    const gstRate = [5, 12, 18, 28][i % 4];
    
    let cgst = 0, sgst = 0, igst = 0;
    let vchType = 'Purchase';
    
    // 70% Purchase, 20% Debit Note, 10% Journal
    const rand = Math.random();
    if (rand < 0.7) {
      vchType = 'Purchase';
      // 70% intra-state, 30% inter-state
      if (i % 10 < 7) {
        cgst = Math.round((taxableValue * gstRate) / 200);
        sgst = cgst;
      } else {
        igst = Math.round((taxableValue * gstRate) / 100);
      }
    } else if (rand < 0.9) {
      vchType = 'DBN'; // Debit Note
      cgst = Math.round((taxableValue * gstRate) / 200);
      sgst = cgst;
    } else {
      vchType = 'JRN'; // Journal (should be filtered out)
      cgst = Math.round((taxableValue * gstRate) / 200);
      sgst = cgst;
    }
    
    const totalTax = cgst + sgst + igst;
    const totalAmount = taxableValue + totalTax;
    
    data.push({
      'Date': generateTallyDate(i),
      'Particulars': vendor.name,
      'Vch Type': vchType,
      'Vch No.': generateTallyInvoiceNumber(i),
      'Party Name': vendor.name,
      'Party GSTIN': vendor.gstin,
      'Taxable Value': taxableValue,
      'CGST': cgst,
      'SGST': sgst,
      'IGST': igst,
      'Total': totalAmount,
    });
    
    // CHAOS 3: Add empty rows randomly
    if (i % 20 === 19) {
      data.push({});
    }
    
    // CHAOS 4: Add sub-total rows every 25 entries
    if (i % 25 === 24) {
      const subTotalTaxable = data.slice(-25).reduce((sum, row) => sum + (parseFloat(row['Taxable Value']) || 0), 0);
      const subTotalAmount = data.slice(-25).reduce((sum, row) => sum + (parseFloat(row['Total']) || 0), 0);
      
      data.push({
        'Date': 'Sub Total:',
        'Particulars': '',
        'Vch Type': '',
        'Vch No.': '',
        'Party Name': '',
        'Party GSTIN': '',
        'Taxable Value': subTotalTaxable,
        'CGST': '',
        'SGST': '',
        'IGST': '',
        'Total': subTotalAmount,
      });
      data.push({}); // Empty row after sub-total
    }
  }
  
  // CHAOS 5: Add grand total at the end
  const grandTotalTaxable = data.reduce((sum, row) => sum + (parseFloat(row['Taxable Value']) || 0), 0);
  const grandTotalAmount = data.reduce((sum, row) => sum + (parseFloat(row['Total']) || 0), 0);
  
  data.push({});
  data.push({
    'Date': 'Grand Total:',
    'Particulars': '',
    'Vch Type': '',
    'Vch No.': '',
    'Party Name': '',
    'Party GSTIN': '',
    'Taxable Value': grandTotalTaxable,
    'CGST': '',
    'SGST': '',
    'IGST': '',
    'Total': grandTotalAmount,
  });
  
  return data;
}

// Generate GSTR-2B (clean format for comparison)
function generateGSTR2B(count = 100) {
  const data = [];
  
  for (let i = 0; i < count; i++) {
    const vendor = REAL_VENDORS[i % REAL_VENDORS.length];
    const taxableValue = generateAmount(i);
    const gstRate = [5, 12, 18, 28][i % 4];
    
    let cgst = 0, sgst = 0, igst = 0, pos = '';
    
    if (i % 10 < 7) {
      cgst = Math.round((taxableValue * gstRate) / 200);
      sgst = cgst;
      pos = '27-Maharashtra';
    } else {
      igst = Math.round((taxableValue * gstRate) / 100);
      pos = '06-Haryana';
    }
    
    const totalTax = cgst + sgst + igst;
    
    // Convert Tally date format to GST portal format
    const tallyDate = generateTallyDate(i);
    const [day, month, year] = tallyDate.split('-');
    const months = { 'Jan': '01', 'Feb': '02', 'Mar': '03', 'Apr': '04', 'May': '05', 'Jun': '06', 
                     'Jul': '07', 'Aug': '08', 'Sep': '09', 'Oct': '10', 'Nov': '11', 'Dec': '12' };
    const gstDate = `${day}/${months[month]}/20${year}`;
    
    data.push({
      'GSTIN/UIN of Supplier': vendor.gstin,
      'Trade/Legal name of the Supplier': vendor.name,
      'Invoice Number': generateTallyInvoiceNumber(i),
      'Invoice date': gstDate,
      'Invoice Value': taxableValue + totalTax,
      'Place Of Supply': pos,
      'Reverse Charge': 'N',
      'Invoice Type': 'Regular',
      'Rate': gstRate,
      'Taxable Value': taxableValue,
      'Integrated Tax': igst,
      'Central Tax': cgst,
      'State/UT Tax': sgst,
      'Cess': 0,
    });
  }
  
  return data;
}

// Generate files
function generateFiles() {
  const outputDir = path.join(__dirname, '..', 'test-data-tally-chaos');
  
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  const sizes = [
    { name: 'small', count: 50 },
    { name: 'medium', count: 200 },
  ];
  
  sizes.forEach(({ name, count }) => {
    // Tally Purchase Register (with chaos)
    const pr = generateTallyPurchaseRegister(count);
    const prWorkbook = XLSX.utils.book_new();
    const prWorksheet = XLSX.utils.json_to_sheet(pr);
    XLSX.utils.book_append_sheet(prWorkbook, prWorksheet, 'Purchase Register');
    XLSX.writeFile(prWorkbook, path.join(outputDir, `tally-purchase-register-${name}.xlsx`));
    
    // GSTR-2B (clean)
    const gstr = generateGSTR2B(count);
    const gstrWorkbook = XLSX.utils.book_new();
    const gstrWorksheet = XLSX.utils.json_to_sheet(gstr);
    XLSX.utils.book_append_sheet(gstrWorkbook, gstrWorksheet, 'B2B');
    XLSX.writeFile(gstrWorkbook, path.join(outputDir, `gstr-2b-${name}.xlsx`));
    
    console.log(`✅ Generated ${name} Tally chaos files (${count} invoices)`);
  });
  
  console.log(`\n🎉 Tally chaos files generated in: ${outputDir}`);
  console.log('\nFiles created:');
  console.log('- tally-purchase-register-small.xlsx (50 invoices + chaos)');
  console.log('- gstr-2b-small.xlsx (50 invoices, clean)');
  console.log('- tally-purchase-register-medium.xlsx (200 invoices + chaos)');
  console.log('- gstr-2b-medium.xlsx (200 invoices, clean)');
  console.log('\nTally chaos includes:');
  console.log('✓ Company header rows (first 4 rows)');
  console.log('✓ Journal entries (JRN) - should be filtered out');
  console.log('✓ Debit Notes (DBN) - should be included');
  console.log('✓ Empty rows scattered throughout');
  console.log('✓ Sub-total rows every 25 entries');
  console.log('✓ Grand total at the end');
  console.log('✓ Tally date format (DD-Mon-YY)');
  console.log('✓ Various voucher number formats');
}

// Run
generateFiles();
