# 🧪 Test Data Generator

## Generate Realistic Dummy Excel Files

This script creates realistic Purchase Register and GSTR-2B files with intentional mismatches for testing TaxVig.

## What It Generates

### Files Created (8 total)

**Purchase Register (Tally Format):**
- `Purchase_Register_200.xlsx` - 200 invoices
- `Purchase_Register_500.xlsx` - 500 invoices
- `Purchase_Register_1K.xlsx` - 1,000 invoices
- `Purchase_Register_5K.xlsx` - 5,000 invoices

**GSTR-2B (Portal Format):**
- `GSTR2B_200.xlsx` - ~200 invoices (with mismatches)
- `GSTR2B_500.xlsx` - ~500 invoices (with mismatches)
- `GSTR2B_1K.xlsx` - ~1,000 invoices (with mismatches)
- `GSTR2B_5K.xlsx` - ~5,000 invoices (with mismatches)

## Intentional Mismatches

The generator creates realistic scenarios:

| Mismatch Type | Percentage | Description |
|---------------|------------|-------------|
| **Missing in Portal** | 10% | Vendor didn't file GST return |
| **Amount Mismatch** | 5% | ±5% difference in taxable value |
| **Date Mismatch** | 3% | Invoice date off by 1-2 days |
| **Missing in Books** | 5% | Extra invoices in GSTR-2B |

**Total Expected Mismatches: ~23% of invoices**

## How to Generate

### Step 1: Install Dependencies

```bash
npm install xlsx
```

### Step 2: Run Generator

```bash
node scripts/generate-test-data.js
```

### Step 3: Find Files

Files will be created in: `taxvig/test-data/`

## File Formats

### Purchase Register (Tally Format)

| Column | Example |
|--------|---------|
| Vch No | VCH/000001 |
| Date | 2024-01-15 |
| Party GSTIN | 27AADCS1234M1Z5 |
| Party Name | XYZ Industries Ltd |
| Taxable Value | 125000.00 |
| CGST Amt | 11250.00 |
| SGST Amt | 11250.00 |
| IGST Amt | 0.00 |
| Total Amount | 147500.00 |

### GSTR-2B (Portal Format)

| Column | Example |
|--------|---------|
| Invoice Number | VCH/000001 |
| Invoice Date | 2024-01-15 |
| Supplier GSTIN | 27AADCS1234M1Z5 |
| Supplier Name | XYZ Industries Ltd |
| Taxable Value | 125000.00 |
| CGST | 11250.00 |
| SGST | 11250.00 |
| IGST | 0.00 |
| Place of Supply | 27 |

## Sample Vendors

The generator uses 10 realistic vendors:

1. ABC Suppliers Pvt Ltd - 09AABCU9603R1ZN
2. XYZ Industries Ltd - 27AADCS1234M1Z5
3. Tech Solutions India - 29AAFCT1234Q1Z3
4. Global Traders - 06AAGCG1234R1ZK
5. Prime Enterprises - 24AAHCP1234M1ZP
6. Metro Supplies Co - 07AAJCM1234N1Z2
7. Elite Manufacturing - 19AAKCE1234P1ZV
8. Smart Systems Pvt Ltd - 36AALCS1234Q1ZX
9. Mega Corp India - 33AAMCM1234R1Z9
10. Quality Products Ltd - 22AANCP1234M1ZA

**Buyer GSTIN:** 09AABCU9603R1ZN (ABC Suppliers Pvt Ltd)

## Testing Workflow

### 1. Generate Files
```bash
node scripts/generate-test-data.js
```

### 2. Test Small File (200 invoices)
- Upload `Purchase_Register_200.xlsx`
- Upload `GSTR2B_200.xlsx`
- Expected: ~46 mismatches, ~₹50K-100K recovery

### 3. Test Medium File (1K invoices)
- Upload `Purchase_Register_1K.xlsx`
- Upload `GSTR2B_1K.xlsx`
- Expected: ~230 mismatches, ~₹500K-1M recovery

### 4. Test Large File (5K invoices)
- Upload `Purchase_Register_5K.xlsx`
- Upload `GSTR2B_5K.xlsx`
- Expected: ~1,150 mismatches, ~₹2M-5M recovery
- Performance test: Should complete in 30-60 seconds

## Expected Results

### 200 Invoices
```
Perfect Matches: ~154 (77%)
Partial Matches: ~10 (5%)
Missing in Portal: ~20 (10%)
Missing in Books: ~10 (5%)
Date Mismatches: ~6 (3%)
```

### 1,000 Invoices
```
Perfect Matches: ~770 (77%)
Partial Matches: ~50 (5%)
Missing in Portal: ~100 (10%)
Missing in Books: ~50 (5%)
Date Mismatches: ~30 (3%)
```

### 5,000 Invoices
```
Perfect Matches: ~3,850 (77%)
Partial Matches: ~250 (5%)
Missing in Portal: ~500 (10%)
Missing in Books: ~250 (5%)
Date Mismatches: ~150 (3%)
```

## Features to Test

### ✅ Auto-Client Detection
- System should detect GSTIN: 09AABCU9603R1ZN
- Should auto-select/create "ABC Suppliers Pvt Ltd"

### ✅ Column Mapping
- Purchase Register uses: "Vch No", "Party GSTIN", "CGST Amt"
- GSTR-2B uses: "Invoice Number", "Supplier GSTIN", "CGST"
- Fuzzy matcher should auto-map correctly

### ✅ Reconciliation Engine
- Should find perfect matches
- Should detect amount mismatches (±5%)
- Should identify missing invoices
- Should calculate potential recovery

### ✅ Performance
- 200 invoices: <2 seconds
- 1K invoices: 5-10 seconds
- 5K invoices: 30-60 seconds

## Troubleshooting

### "Cannot find module 'xlsx'"
```bash
npm install xlsx
```

### Files not generated
Check if `test-data` folder was created in `taxvig/test-data/`

### Want different mismatch rates?
Edit `generate-test-data.js`:
```javascript
// Line 95: Change mismatch rate
if (random < 0.10) { // Change 0.10 to 0.20 for 20% missing
```

## Customization

### Change Invoice Count
```javascript
const sizes = [
  { count: 100, label: '100' },   // Add custom size
  { count: 200, label: '200' },
  // ...
];
```

### Change Date Range
```javascript
const startDate = new Date('2024-01-01'); // Change month
const endDate = new Date('2024-01-31');
```

### Add More Vendors
```javascript
const vendors = [
  { name: 'Your Company', gstin: '12ABCDE1234F1Z5', state: '12' },
  // Add more...
];
```

## Real-World Simulation

These files simulate real CA scenarios:

**Scenario 1: Clean Client (200 invoices)**
- Most invoices match perfectly
- Few vendor filing issues
- Small recovery potential

**Scenario 2: Average Client (1K invoices)**
- Typical mismatch rate
- Some vendor issues
- Moderate recovery potential

**Scenario 3: Problematic Client (5K invoices)**
- Large volume
- Multiple issues
- High recovery potential
- Tests system performance

---

**Ready to test? Run the generator and start reconciling!** 🚀
