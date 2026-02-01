# Reconciliation Flow - What Shows When & Why

## The Text You're Seeing

**"Upload both files, then click Reconcile • Powered by V2 High-Performance Engine ⚡"**

This text is ALWAYS shown at the top of the page (line 384 in `app/(app)/reconcile/page.tsx`).

## The Complete Flow

### Step 1: Upload Files (Initial State)
**When**: `step === 1` (default state when page loads)
**Shows**:
- Header: "Smart Reconcile"
- Subtitle: "Upload both files, then click Reconcile • Powered by V2 High-Performance Engine ⚡"
- Two upload boxes: Purchase Register + GSTR-2B
- "Reconcile Now" button (only appears when BOTH files uploaded)

**Triggers**:
- User uploads Tally file → `handleTallyUpload()` → Parses file → Stores in state
- User uploads GSTR-2B file → `handleGSTR2BUpload()` → Parses file → Stores in state
- When both files uploaded → "Reconcile Now" button appears

### Step 2: Client Detection & Column Mapping
**When**: User clicks "Reconcile Now" → `handleReconcileClick()` → `setStep(2)`
**Shows**:
- Header: "Smart Reconcile" (same)
- Subtitle: "Upload both files..." (STILL SHOWS - this is the issue!)
- Client auto-detector (if GSTIN found)
- OR "Create Test Client" button (if GSTIN not found)
- Column mapping UI (after client selected)
- "Start Reconciliation" button (after columns mapped)

**Triggers**:
- Auto-detect client from GSTIN → `autoDetectClient()`
- User confirms client → `handleClientConfirmed()` → Shows column mappers
- User maps columns → `handleTallyMappingConfirmed()` + `handleGstr2bMappingConfirmed()`
- User clicks "Start Reconciliation" → `handleStartReconciliation()`

### Step 3: Processing
**When**: User clicks "Start Reconciliation" → Stores data in IndexedDB → Navigates to `/reconcile/results`
**Shows**:
- Progress indicator
- "Converting data format..."
- "Preparing data for V2 engine..."
- "Data parsed! Starting reconciliation..."

**Triggers**:
- Data stored in IndexedDB
- Router navigates to `/reconcile/results?client=xxx&period=xxx&mode=new`

### Step 4: Results Page
**When**: On `/reconcile/results` page
**Shows**:
- "Starting Reconciliation" spinner (if data loading)
- Progress bar with phases (indexing, pass1, pass2, finalizing)
- Results table (when complete)

**Triggers**:
- Loads data from IndexedDB
- Starts reconciliation worker
- Shows results incrementally

## Why You're Stuck Seeing "Upload both files..."

**Problem**: When you upload real complex data and click "Reconcile Now", it's NOT moving to step 2.

**Reason**: One of these is failing:
1. File parsing fails → `tallyRawData.length === 0` or `gstr2bRawData.length === 0`
2. Auto-detection fails → But now we have fallback, so should still show step 2
3. Some error is thrown → Check console logs

## The Fix I Added

I added extensive logging in `handleReconcileClick()`:
```javascript
console.log('🚀 Starting reconciliation flow...');
console.log('📊 Data loaded:', { tallyRows, gstr2bRows, ... });
console.log('🔍 Looking for GSTIN column:', gstinColumn);
console.log('➡️ Moving to step 2');
```

And a fallback UI if detection fails:
```javascript
{!detectedClient && !selectedClientId && (
  <Card>
    <Button>Create Test Client & Continue</Button>
  </Card>
)}
```

## What to Check

1. **Upload your real files**
2. **Open browser console (F12)**
3. **Look for these logs**:
   - `📤 Uploading Tally file: ...`
   - `✅ Parsed rows: X`
   - `🚀 Starting reconciliation flow...`
   - `➡️ Moving to step 2`

4. **If you DON'T see "➡️ Moving to step 2"**:
   - Something is blocking before `setStep(2)`
   - Check for errors in console

5. **If you DO see "➡️ Moving to step 2" but UI doesn't change**:
   - React state update issue
   - Try refreshing page

## Quick Test

Upload the generated test files:
- `test-data-exact-screenshot/messy-tally-pr-small.xlsx`
- `test-data-exact-screenshot/messy-gstr2b-small.xlsx`

These should work and move to step 2 immediately.
