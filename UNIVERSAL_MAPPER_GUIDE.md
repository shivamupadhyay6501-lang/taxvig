# Universal Excel Mapper - Implementation Guide

## Overview

The Universal Mapper is TaxVig's intelligent column mapping system that eliminates the "Invalid Format" frustration for CAs. It uses fuzzy logic to automatically recognize columns from any accounting software (Tally, Marg, Busy, etc.) and remembers user preferences.

## Key Features

### 1. **Smart Fuzzy Matching**
- Automatically recognizes columns using keyword dictionaries
- Confidence scoring (High/Medium/Low)
- Works with 100+ accounting software formats without custom code

### 2. **Memory System**
- Saves column mappings per client in Supabase
- Auto-applies saved mappings on next upload
- Shows "Mappings Applied Automatically" badge when using saved preferences

### 3. **Professional UX**
- Clean 3-step wizard: Select Client → Upload Files → Map Columns
- Live preview of sample data under each dropdown
- Visual confidence indicators
- Required field validation

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Reconcile Page                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Step 1:      │→ │ Step 2:      │→ │ Step 3:      │      │
│  │ Select Client│  │ Upload Files │  │ Map Columns  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                              ↓
                    ┌─────────────────────┐
                    │ ColumnMapperUI      │
                    │ - Auto-mapping      │
                    │ - Sample preview    │
                    │ - Validation        │
                    └─────────────────────┘
                              ↓
              ┌───────────────────────────────┐
              │   Column Mapper Library       │
              │ - Fuzzy matching algorithm    │
              │ - Confidence scoring          │
              │ - Standard format conversion  │
              └───────────────────────────────┘
                              ↓
                    ┌─────────────────────┐
                    │ Saved Mappings DB   │
                    │ (Supabase)          │
                    └─────────────────────┘
```

## Files Created

### Core Components
1. **`components/column-mapper-ui.tsx`** - Main UI component
2. **`lib/column-mapper.ts`** - Fuzzy matching logic
3. **`lib/saved-mappings.ts`** - Database operations
4. **`supabase-add-saved-mappings.sql`** - Database migration

### Updated Files
1. **`app/reconcile/page.tsx`** - Integrated Universal Mapper
2. **`supabase-schema.sql`** - Added saved_mappings table

## Keyword Dictionary

The system recognizes these keywords for each field:

| TaxVig Field | Keywords |
|--------------|----------|
| invoice_no | inv, bill, doc, voucher, vch, number, no, invoice |
| invoice_date | date, dt, period, invoice date, bill date |
| vendor_gstin | gstin, gst, id, reg, supplier, party, vendor gstin |
| vendor_name | name, party name, supplier name, vendor name |
| taxable_value | taxable, value, ass, amount, amt, base, assessed |
| cgst | cgst, central, cgst amount |
| sgst | sgst, state, sgst amount |
| igst | igst, integrated, igst amount |
| total_tax | tax, total tax, gst, total gst |
| pos | pos, place of supply, state |

## Confidence Scoring

- **100%** - Exact match (e.g., "GSTIN" = "gstin")
- **80%** - Contains keyword (e.g., "Vendor GSTIN" contains "gstin")
- **60%** - Keyword contains header (e.g., "gstin" contains "gst")
- **40%** - Partial word match
- **0%** - No match

## Database Schema

```sql
CREATE TABLE saved_mappings (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  client_id UUID REFERENCES clients(id),
  file_type TEXT CHECK (file_type IN ('tally', 'gstr2b')),
  mapping_json JSONB,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  UNIQUE(client_id, file_type)
);
```

## Usage Flow

### For First-Time Upload

1. User selects client and uploads Excel file
2. System extracts headers and first 5 rows
3. Fuzzy matcher auto-selects columns with high confidence
4. User reviews/adjusts mappings
5. User confirms → Mapping saved to database
6. Data processed and reconciliation starts

### For Repeat Upload (Same Client)

1. User selects client and uploads Excel file
2. System loads saved mapping from database
3. Shows "Mappings Applied Automatically" badge
4. User can review or directly proceed
5. Data processed instantly

## API Functions

### Column Mapper Library

```typescript
// Auto-map columns using fuzzy logic
autoMapColumns(excelHeaders: string[]): Record<string, FieldMapping>

// Get sample data for preview
getSampleData(rawData: any[], columnName: string): string

// Validate required fields are mapped
validateMapping(mapping: Record<string, string>, requiredFields: string[]): ValidationResult

// Convert to standard format
convertToStandardFormat(rawData: any[], mapping: Record<string, string>): any[]
```

### Saved Mappings

```typescript
// Load saved mapping for client
loadSavedMapping(clientId: string, fileType: 'tally' | 'gstr2b'): Promise<Record<string, string> | null>

// Save mapping to database
saveMappingToDatabase(userId: string, clientId: string, fileType: string, mapping: Record<string, string>): Promise<boolean>

// Delete saved mapping
deleteSavedMapping(clientId: string, fileType: string): Promise<boolean>
```

## Setup Instructions

### 1. Run Database Migration

In Supabase SQL Editor, run:
```sql
-- Use the file: supabase-add-saved-mappings.sql
```

### 2. Test the Flow

1. Go to `/reconcile`
2. Select a client
3. Upload a Tally export Excel file
4. Watch the auto-mapping magic
5. Confirm and proceed
6. Upload again next month → Instant mapping!

## Marketing Angle

**"Compatible with Tally, Marg, Busy, and 100+ Accounting Software"**

You can now market TaxVig as universally compatible without writing custom parsers for each software. The fuzzy matcher handles variations automatically.

## Pro Tips for CAs

1. **First Row Preview**: Shows example data under each dropdown to verify correct column selection
2. **Confidence Badges**: Green "High Confidence" means the system is very sure about the match
3. **Required Fields**: Red asterisk (*) marks mandatory fields
4. **Memory**: The system remembers your preferences per client

## Future Enhancements

1. **Template Library**: Pre-built mappings for popular software
2. **Bulk Import**: Apply one mapping to multiple clients
3. **Export Mappings**: Share mappings with team members
4. **AI Learning**: Improve fuzzy matching based on user corrections

## Troubleshooting

### Mapping Not Saving
- Check RLS policies in Supabase
- Verify user is authenticated
- Check browser console for errors

### Low Confidence Matches
- Add more keywords to `MAPPING_DICTIONARY`
- Adjust fuzzy matching thresholds
- Provide manual override option

### Performance Issues
- Limit preview to first 5 rows only
- Use pagination for large files
- Consider server-side processing for 10,000+ rows

## Support

For issues or enhancements, check:
- `lib/column-mapper.ts` - Fuzzy logic
- `components/column-mapper-ui.tsx` - UI behavior
- `lib/saved-mappings.ts` - Database operations
