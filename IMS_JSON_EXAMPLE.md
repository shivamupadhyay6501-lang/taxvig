# 📄 Perfect IMS JSON Output Example

## Expected Format

```json
{
  "gstin": "07AAJCM1234N1Z2",
  "fp": "012026",
  "gt": 42701212.72,
  "cur_gt": 42701212.72,
  "b2b": [
    {
      "ctin": "22AANCP1234M1ZA",
      "inv": [
        {
          "inum": "INV-2026-001",
          "dt": "10-01-2026",
          "val": 125000.50,
          "pos": "22",
          "rchrg": "N",
          "inv_typ": "R",
          "itc_avl": "Y",
          "rsn": "Verified and accepted",
          "action": "ATR"
        },
        {
          "inum": "INV-2026-002",
          "dt": "15-01-2026",
          "val": 250000.00,
          "pos": "22",
          "rchrg": "N",
          "inv_typ": "R",
          "itc_avl": "Y",
          "rsn": "Verified and accepted",
          "action": "ATR"
        }
      ]
    },
    {
      "ctin": "27AABCU9603R1ZM",
      "inv": [
        {
          "inum": "INV-2026-003",
          "dt": "20-01-2026",
          "val": 500000.00,
          "pos": "27",
          "rchrg": "N",
          "inv_typ": "R",
          "itc_avl": "Y",
          "rsn": "Pending verification",
          "action": "PND"
        }
      ]
    }
  ]
}
```

## Field Descriptions

### Root Level:
- **gstin**: Recipient's GSTIN (your company)
- **fp**: Financial Period (MMYYYY format)
- **gt**: Grand Total of all invoices
- **cur_gt**: Current Grand Total (same as gt)

### B2B Array:
- **ctin**: Counter-party (Supplier) GSTIN
- **inv**: Array of invoices from this supplier

### Invoice Level:
- **inum**: Invoice Number
- **dt**: Invoice Date (DD-MM-YYYY)
- **val**: Invoice Value (amount)
- **pos**: Place of Supply (state code)
- **rchrg**: Reverse Charge (Y/N)
- **inv_typ**: Invoice Type (R = Regular)
- **itc_avl**: ITC Available (Y/N)
- **rsn**: Reason for action
- **action**: IMS Action Code
  - **ATR**: Accept
  - **REJ**: Reject
  - **PND**: Pending

## Supplier Grouping

All invoices from the same supplier are grouped together:

```json
{
  "ctin": "22AANCP1234M1ZA",  // Supplier 1
  "inv": [
    { "inum": "INV-001", ... },  // Invoice 1
    { "inum": "INV-002", ... },  // Invoice 2
    { "inum": "INV-003", ... }   // Invoice 3
  ]
}
```

## Grand Total Calculation

```
Supplier 1: INV-001 (125000.50) + INV-002 (250000.00) = 375000.50
Supplier 2: INV-003 (500000.00) = 500000.00
Grand Total (gt): 875000.50
```

## Action Codes

### ATR (Accept)
```json
{
  "rsn": "Verified and accepted",
  "action": "ATR"
}
```

### REJ (Reject)
```json
{
  "rsn": "Rejected after verification",
  "action": "REJ"
}
```

### PND (Pending)
```json
{
  "rsn": "Pending verification",
  "action": "PND"
}
```

## Console Output

When generating JSON, you'll see:

```
📊 IMS JSON Generation Summary:
   Total: 150
   ✅ Included: 142
   ❌ Skipped: 8
   🔧 Auto-fixed: 23
   💰 Grand Total: ₹42,701,212.72
   👥 Suppliers: 45
   ⚠️ Issues: 31
```

## Validation Checklist

Before uploading to GST Portal:

- [ ] `gstin` is correct (your GSTIN)
- [ ] `fp` matches the period (MMYYYY)
- [ ] `gt` and `cur_gt` are equal
- [ ] `b2b` array is not empty
- [ ] All `ctin` values are valid GSTINs
- [ ] All `dt` values are in DD-MM-YYYY format
- [ ] All `val` values are positive numbers
- [ ] All `action` values are ATR/REJ/PND

## Common Issues

### Empty b2b Array
```json
{
  "gstin": "07AAJCM1234N1Z2",
  "fp": "012026",
  "gt": 0,
  "cur_gt": 0,
  "b2b": []  // ❌ Problem!
}
```

**Causes:**
- All invoices missing GSTIN
- All amounts are zero
- All invoices are NOT_IN_2B

**Fix:** Check console logs for skipped invoices

### Incorrect Grouping
```json
{
  "b2b": [
    { "ctin": "22AANCP1234M1ZA", "inv": [{ ... }] },
    { "ctin": "22AANCP1234M1ZA", "inv": [{ ... }] }  // ❌ Duplicate!
  ]
}
```

**Fix:** Our smart generator automatically groups by GSTIN ✅

### Invalid Date Format
```json
{
  "dt": "2026-01-10"  // ❌ Wrong format
}
```

**Should be:**
```json
{
  "dt": "10-01-2026"  // ✅ DD-MM-YYYY
}
```

**Fix:** Auto-corrected by smart generator ✅

## Upload to GST Portal

1. Download JSON file
2. Go to GST Portal → IMS
3. Upload JSON file
4. Review actions
5. Submit

Done! 🎉
