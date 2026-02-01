/**
 * Generate EXACT replica of the messy screenshots you showed
 * This is the REAL chaos that's breaking the system
 */

const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// Real vendors from screenshots
const VENDORS = [
  { name: 'SHREE GANESH TRADERS', gstin: '24AABCS1234A1Z5' },
  { name: 'RAJESH KUMAR & CO', gstin: '27AACPR5678B1Z9' },
  { name: 'MODERN ENTERPRISES', gstin: '29AADCM9012C1Z3' },
  { name: 'BALAJI INDUSTRIES', gstin: '06AAEBI3456D1Z7' },
  { name: 'SAI TRADERS', gstin: '19AAFST7890E1Z1' },
  { name: 'VISHNU SUPPLIERS', gstin: '07AAGVS2345F1Z4' },
  { name: 'LAKSHMI ENTERPRISES', gstin: '27AAHLE6789G1Z8' },
  { name: 'KRISHNA TRADERS', gstin: '29AAIKT0123H1Z2' },
];

// Generate messy Tally-style Purchase Register
function generateMessyTallyPR(count = 100) {
  const data = [];
  
  // CHAOS 1: Company header (3-4 rows at top)
  data.push({
    '__EMPTY': 'RAMESH TRADING COMPANY PVT LTD',
    '__EMPTY_1': '',
    '__EMPTY_2': '',
    '__EMPTY_3': '',
    '__EMPTY_4': '',
    '__EMPTY_5': '',
    '__EMPTY_6': '',
    '__EMPTY_7': '',
    '__EMPTY_8': '',
    '__EMPTY_9': '',
  });
  
  data.push({
    '__EMPTY': 'Plot No. 45, Industrial Area, Phase-II',
    '__EMPTY_1': 'Chandigarh - 160002',
    '__EMPTY_2': '',
    '__EMPTY_3': '',
    '__EMPTY_4': '',
    '__EMPTY_5': '',
    '__EMPTY_6': '',
    '__EMPTY_7': '',
    '__EMPTY_8': '',
    '__EMPTY_9': '',
  });
  
  data.push({
    '__EMPTY': 'Purchase Register',
    '__EMPTY_1': '',
    '__EMPTY_2': 'Period: 01-Apr-2024 to 31-Mar-2025',
    '__EMPTY_3': '',
    '__EMPTY_4': '',
    '__EMPTY_5': '',
    '__EMPTY_6': '',
    '__EMPTY_7': '',
    '__EMPTY_8': '',
    '__EMPTY_9': '',
  });
  
  data.push({}); // Empty row
  
  // CHAOS 2: Actual header row (but with weird spacing)
  data.push({
    'Date': 'Date',
    'Particulars': 'Particulars',
    'Vch Type': 'Vch Type',
    'Vch No.': 'Vch No.',
    'Party Name': 'Party Name',
    'Party GSTIN': 'Party GSTIN',
    'Taxable Value': 'Taxable Value',
    'CGST': 'CGST',
    'SGST': 'SGST',
    'IGST': 'IGST',
    'Total': 'Total',
  });
  
  // CHAOS 3: Actual data with various voucher types
  for (let i = 0; i < count; i++) {
    const vendor = VENDORS[i % VENDORS.length];
    let taxableValue = Math.round(10000 + Math.random() * 90000);
    const gstRate = [5, 12, 18, 28][i % 4];
    
    let vchType = 'Purchase';
    let cgst = 0, sgst = 0, igst = 0;
    
    // 60% Purchase, 20% Debit Note, 10% Credit Note, 10% Journal
    const rand = Math.random();
    if (rand < 0.6) {
      vchType = 'Purchase';
      if (i % 10 < 7) {
        cgst = Math.round((taxableValue * gstRate) / 200);
        sgst = cgst;
      } else {
        igst = Math.round((taxableValue * gstRate) / 100);
      }
    } else if (rand < 0.8) {
      vchType = 'Debit Note';
      cgst = Math.round((taxableValue * gstRate) / 200);
      sgst = cgst;
    } else if (rand < 0.9) {
      vchType = 'Credit Note';
      taxableValue = -taxableValue; // Negative!
      cgst = -Math.round((Math.abs(taxableValue) * gstRate) / 200); // Negative!
      sgst = cgst;
    } else {
      vchType = 'Journal';
      cgst = Math.round((taxableValue * gstRate) / 200);
      sgst = cgst;
    }
    
    const totalTax = cgst + sgst + igst;
    const totalAmount = taxableValue + totalTax;
    
    // Generate messy date (DD-Mon-YY format)
    const date = new Date(2024, 3 + Math.floor(i / 10), 1 + (i % 28));
    const day = String(date.getDate()).padStart(2, '0');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const year = String(date.getFullYear()).slice(-2);
    const dateStr = `${day}-${month}-${year}`;
    
    // Generate messy invoice numbers
    const invFormats = [
      `PI/${2024}/${String(i + 1).padStart(4, '0')}`,
      `INV-${String(i + 1).padStart(5, '0')}`,
      `${String(i + 1).padStart(6, '0')}`,
      `RJ/24/${String(i + 1).padStart(3, '0')}`,
      `VCH/${String(i + 1).padStart(6, '0')}`,
    ];
    const invNo = invFormats[i % invFormats.length];
    
    data.push({
      'Date': dateStr,
      'Particulars': vendor.name,
      'Vch Type': vchType,
      'Vch No.': invNo,
      'Party Name': vendor.name,
      'Party GSTIN': vendor.gstin,
      'Taxable Value': taxableValue,
      'CGST': cgst,
      'SGST': sgst,
      'IGST': igst,
      'Total': totalAmount,
    });
    
    // CHAOS 4: Random empty rows
    if (i % 15 === 14) {
      data.push({});
    }
    
    // CHAOS 5: Sub-totals every 20 rows
    if (i % 20 === 19) {
      const lastTwenty = data.slice(-20).filter(r => r['Taxable Value']);
      const subTotalTaxable = lastTwenty.reduce((sum, r) => sum + (parseFloat(r['Taxable Value']) || 0), 0);
      const subTotalAmount = lastTwenty.reduce((sum, r) => sum + (parseFloat(r['Total']) || 0), 0);
      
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
      data.push({}); // Empty after sub-total
    }
  }
  
  // CHAOS 6: Grand Total at end
  const allData = data.filter(r => r['Taxable Value'] && typeof r['Taxable Value'] === 'number');
  const grandTotalTaxable = allData.reduce((sum, r) => sum + (parseFloat(r['Taxable Value']) || 0), 0);
  const grandTotalAmount = allData.reduce((sum, r) => sum + (parseFloat(r['Total']) || 0), 0);
  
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

// Generate messy GSTR-2B (from GST portal)
function generateMessyGSTR2B(count = 100) {
  const data = [];
  
  // GSTR-2B has cleaner format but different column names
  for (let i = 0; i < count; i++) {
    const vendor = VENDORS[i % VENDORS.length];
    const taxableValue = Math.round(10000 + Math.random() * 90000);
    const gstRate = [5, 12, 18, 28][i % 4];
    
    let cgst = 0, sgst = 0, igst = 0, pos = '';
    
    if (i % 10 < 7) {
      cgst = Math.round((taxableValue * gstRate) / 200);
      sgst = cgst;
      pos = '04-Chandigarh';
    } else {
      igst = Math.round((taxableValue * gstRate) / 100);
      pos = '27-Maharashtra';
    }
    
    const totalTax = cgst + sgst + igst;
    
    // Date in DD/MM/YYYY format (GST portal format)
    const date = new Date(2024, 3 + Math.floor(i / 10), 1 + (i % 28));
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const dateStr = `${day}/${month}/${year}`;
    
    // Invoice numbers (slightly different from Tally)
    const invFormats = [
      `PI/${2024}/${String(i + 1).padStart(4, '0')}`,
      `INV-${String(i + 1).padStart(5, '0')}`,
      `${String(i + 1).padStart(6, '0')}`,
      `RJ/24/${String(i + 1).padStart(3, '0')}`,
      `VCH/${String(i + 1).padStart(6, '0')}`,
    ];
    const invNo = invFormats[i % invFormats.length];
    
    // Add some variations (10% mismatch)
    let finalInvNo = invNo;
    let finalTaxableValue = taxableValue;
    let finalCgst = cgst;
    let finalSgst = sgst;
    let finalIgst = igst;
    
    if (Math.random() < 0.1) {
      const mismatchType = Math.floor(Math.random() * 3);
      if (mismatchType === 0) {
        // Amount mismatch
        finalTaxableValue = Math.round(taxableValue * (1 + (Math.random() * 0.1 - 0.05)));
        finalCgst = Math.round((finalTaxableValue * gstRate) / 200);
        finalSgst = finalCgst;
        finalIgst = Math.round((finalTaxableValue * gstRate) / 100);
      } else if (mismatchType === 1) {
        // Invoice number with extra spaces
        finalInvNo = invNo.replace('/', ' / ').replace('-', ' - ');
      } else {
        // Tax component mismatch
        finalCgst = Math.round(cgst * 1.05);
        finalSgst = Math.round(sgst * 0.95);
      }
    }
    
    data.push({
      'GSTIN/UIN of Supplier': vendor.gstin,
      'Trade/Legal name of the Supplier': vendor.name,
      'Invoice Number': finalInvNo,
      'Invoice date': dateStr,
      'Invoice Value': finalTaxableValue + finalCgst + finalSgst + finalIgst,
      'Place Of Supply': pos,
      'Reverse Charge': 'N',
      'Invoice Type': 'Regular',
      'Rate': gstRate,
      'Taxable Value': finalTaxableValue,
      'Integrated Tax': finalIgst,
      'Central Tax': finalCgst,
      'State/UT Tax': finalSgst,
      'Cess': 0,
    });
  }
  
  // Add some invoices ONLY in GSTR-2B (missing in books)
  for (let i = 0; i < 5; i++) {
    const vendor = VENDORS[i % VENDORS.length];
    const taxableValue = Math.round(10000 + Math.random() * 50000);
    const gstRate = 18;
    const cgst = Math.round((taxableValue * gstRate) / 200);
    const sgst = cgst;
    
    const date = new Date(2024, 6, 15 + i);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const dateStr = `${day}/${month}/${year}`;
    
    data.push({
      'GSTIN/UIN of Supplier': vendor.gstin,
      'Trade/Legal name of the Supplier': vendor.name,
      'Invoice Number': `MISSING-${String(i + 1).padStart(4, '0')}`,
      'Invoice date': dateStr,
      'Invoice Value': taxableValue + cgst + sgst,
      'Place Of Supply': '04-Chandigarh',
      'Reverse Charge': 'N',
      'Invoice Type': 'Regular',
      'Rate': gstRate,
      'Taxable Value': taxableValue,
      'Integrated Tax': 0,
      'Central Tax': cgst,
      'State/UT Tax': sgst,
      'Cess': 0,
    });
  }
  
  return data;
}

// Generate files
function generateFiles() {
  const outputDir = path.join(__dirname, '..', 'test-data-exact-screenshot');
  
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  // Generate small and medium sizes
  const sizes = [
    { name: 'small', count: 50 },
    { name: 'medium', count: 150 },
  ];
  
  sizes.forEach(({ name, count }) => {
    // Messy Tally Purchase Register
    const pr = generateMessyTallyPR(count);
    const prWorkbook = XLSX.utils.book_new();
    const prWorksheet = XLSX.utils.json_to_sheet(pr);
    XLSX.utils.book_append_sheet(prWorkbook, prWorksheet, 'Purchase Register');
    XLSX.writeFile(prWorkbook, path.join(outputDir, `messy-tally-pr-${name}.xlsx`));
    
    // Messy GSTR-2B
    const gstr = generateMessyGSTR2B(count);
    const gstrWorkbook = XLSX.utils.book_new();
    const gstrWorksheet = XLSX.utils.json_to_sheet(gstr);
    XLSX.utils.book_append_sheet(gstrWorkbook, gstrWorksheet, 'B2B');
    XLSX.writeFile(gstrWorkbook, path.join(outputDir, `messy-gstr2b-${name}.xlsx`));
    
    console.log(`✅ Generated ${name} EXACT screenshot replica (${count} invoices)`);
  });
  
  console.log(`\n🎉 EXACT screenshot replica files generated in: ${outputDir}`);
  console.log('\nFiles created:');
  console.log('- messy-tally-pr-small.xlsx (50 invoices + ALL the chaos)');
  console.log('- messy-gstr2b-small.xlsx (55 invoices, 5 missing in books)');
  console.log('- messy-tally-pr-medium.xlsx (150 invoices + ALL the chaos)');
  console.log('- messy-gstr2b-medium.xlsx (155 invoices, 5 missing in books)');
  console.log('\nThis EXACT chaos includes:');
  console.log('✓ Company header rows (3-4 rows at top)');
  console.log('✓ __EMPTY columns from Excel artifacts');
  console.log('✓ Journal entries (should be filtered)');
  console.log('✓ Debit Notes (should be included)');
  console.log('✓ Credit Notes with NEGATIVE values');
  console.log('✓ Empty rows scattered throughout');
  console.log('✓ Sub-total rows every 20 entries');
  console.log('✓ Grand total at end');
  console.log('✓ Tally date format (DD-Mon-YY)');
  console.log('✓ GST portal date format (DD/MM/YYYY)');
  console.log('✓ Various invoice number formats');
  console.log('✓ 10% realistic mismatches');
  console.log('✓ 5 invoices missing in books');
}

// Run
generateFiles();
