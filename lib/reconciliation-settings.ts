import { ReconciliationSettings, DEFAULT_SETTINGS } from '@/types/reconciliation-settings';

/**
 * Load reconciliation settings for a client
 */
export async function loadReconciliationSettings(
  clientId: string
): Promise<ReconciliationSettings> {
  try {
    const response = await fetch(`/api/reconciliation-settings?client_id=${clientId}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        return {
          ...DEFAULT_SETTINGS,
          client_id: clientId,
        };
      }
      throw new Error('Failed to load settings');
    }

    const data = await response.json();
    return data.settings;
  } catch (error: any) {
    console.error('Error loading reconciliation settings:', error?.message || error || 'Unknown error');
    return {
      ...DEFAULT_SETTINGS,
      client_id: clientId,
    };
  }
}

/**
 * Save reconciliation settings for a client
 */
export async function saveReconciliationSettings(
  userId: string,
  settings: ReconciliationSettings
): Promise<boolean> {
  try {
    const response = await fetch('/api/reconciliation-settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });

    if (!response.ok) throw new Error('Failed to save settings');
    return true;
  } catch (error) {
    console.error('Error saving reconciliation settings:', error);
    return false;
  }
}

/**
 * Check if amount difference is within tolerance
 */
export function isAmountWithinTolerance(
  amount1: number,
  amount2: number,
  settings: ReconciliationSettings
): boolean {
  if (settings.amount_tolerance_type === 'strict') {
    return amount1 === amount2;
  }

  const diff = Math.abs(amount1 - amount2);

  if (settings.amount_tolerance_type === 'fixed') {
    return diff <= settings.amount_tolerance_value;
  }

  // Percentage tolerance
  const avgAmount = (amount1 + amount2) / 2;
  const percentDiff = (diff / avgAmount) * 100;
  return percentDiff <= settings.amount_tolerance_value;
}

/**
 * Check if date difference is within tolerance
 */
export function isDateWithinTolerance(
  date1: string,
  date2: string,
  settings: ReconciliationSettings
): boolean {
  if (settings.date_tolerance_days === -1) {
    return true; // Ignore dates
  }

  if (settings.date_tolerance_days === 0) {
    return date1 === date2; // Exact match
  }

  try {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffDays = Math.abs((d1.getTime() - d2.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= settings.date_tolerance_days;
  } catch {
    return false;
  }
}

/**
 * Normalize GSTIN for comparison
 */
export function normalizeGSTIN(gstin: string, strict: boolean): string {
  if (strict) {
    return gstin.trim().toUpperCase();
  }
  // Remove spaces, dashes, and normalize
  return gstin.replace(/[\s-]/g, '').trim().toUpperCase();
}
