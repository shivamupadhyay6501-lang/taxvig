"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Settings, Save } from "lucide-react";
import { ReconciliationSettings, DEFAULT_SETTINGS } from "@/types/reconciliation-settings";
import { loadReconciliationSettings, saveReconciliationSettings } from "@/lib/reconciliation-settings";

interface ReconciliationSettingsUIProps {
  userId: string;
  clientId: string;
  clientName: string;
  onSettingsSaved?: (settings: ReconciliationSettings) => void;
}

export function ReconciliationSettingsUI({
  userId,
  clientId,
  clientName,
  onSettingsSaved,
}: ReconciliationSettingsUIProps) {
  const [settings, setSettings] = useState<ReconciliationSettings>({
    ...DEFAULT_SETTINGS,
    client_id: clientId,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, [clientId]);

  const loadSettings = async () => {
    setLoading(true);
    const loaded = await loadReconciliationSettings(clientId);
    setSettings(loaded);
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const success = await saveReconciliationSettings(userId, settings);
    if (success && onSettingsSaved) {
      onSettingsSaved(settings);
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-muted-foreground">Loading settings...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          <CardTitle>Reconciliation Settings</CardTitle>
        </div>
        <CardDescription>
          Configure tolerance levels for {clientName}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Amount Tolerance */}
        <div className="space-y-3">
          <label className="text-sm font-semibold">Amount Tolerance</label>
          <select
            className="w-full p-2 rounded-md border bg-card text-foreground"
            value={settings.amount_tolerance_type}
            onChange={(e: any) =>
              setSettings({ ...settings, amount_tolerance_type: e.target.value })
            }
          >
            <option value="strict">Strict (₹0 difference)</option>
            <option value="percentage">Percentage tolerance</option>
            <option value="fixed">Fixed amount tolerance</option>
          </select>
          
          {settings.amount_tolerance_type === 'percentage' && (
            <div className="flex items-center gap-2">
              <Input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={settings.amount_tolerance_value}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    amount_tolerance_value: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-24"
              />
              <span className="text-sm text-muted-foreground">% difference allowed</span>
            </div>
          )}
          
          {settings.amount_tolerance_type === 'fixed' && (
            <div className="flex items-center gap-2">
              <span className="text-sm">₹</span>
              <Input
                type="number"
                min="0"
                value={settings.amount_tolerance_value}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    amount_tolerance_value: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-32"
              />
              <span className="text-sm text-muted-foreground">difference allowed</span>
            </div>
          )}
        </div>

        {/* Date Tolerance */}
        <div className="space-y-3">
          <label className="text-sm font-semibold">Date Tolerance</label>
          <select
            className="w-full p-2 rounded-md border bg-card text-foreground"
            value={settings.date_tolerance_days.toString()}
            onChange={(e) =>
              setSettings({ ...settings, date_tolerance_days: parseInt(e.target.value) })
            }
          >
            <option value="0">Exact match only</option>
            <option value="2">±2 days (recommended)</option>
            <option value="5">±5 days</option>
            <option value="-1">Ignore dates completely</option>
          </select>
        </div>

        {/* GSTIN Matching */}
        <div className="space-y-3">
          <label className="text-sm font-semibold">GSTIN Matching</label>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.gstin_strict}
              onChange={(e) =>
                setSettings({ ...settings, gstin_strict: e.target.checked })
              }
              className="w-4 h-4"
            />
            <span className="text-sm">Strict matching (include spaces/dashes)</span>
          </div>
        </div>

        {/* Ignore Small Invoices */}
        <div className="space-y-3">
          <label className="text-sm font-semibold">Ignore Small Invoices</label>
          <div className="flex items-center gap-2">
            <span className="text-sm">Ignore invoices below ₹</span>
            <Input
              type="number"
              min="0"
              step="100"
              value={settings.ignore_below_amount}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  ignore_below_amount: parseFloat(e.target.value) || 0,
                })
              }
              className="w-32"
            />
          </div>
        </div>

        {/* Tax Component Matching */}
        <div className="space-y-3">
          <label className="text-sm font-semibold">Tax Component Matching</label>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.match_tax_components}
              onChange={(e) =>
                setSettings({ ...settings, match_tax_components: e.target.checked })
              }
              className="w-4 h-4"
            />
            <span className="text-sm">Match CGST/SGST/IGST separately</span>
          </div>
        </div>

        {/* Save Button */}
        <Button onClick={handleSave} disabled={saving} className="w-full" size="lg">
          <Save className="h-4 w-4 mr-2" />
          {saving ? 'Saving...' : 'Save Settings & Continue'}
        </Button>

        <div className="text-xs text-muted-foreground bg-blue-500/10 p-3 rounded-lg border border-blue-500/20">
          <strong>Note:</strong> These settings will be used for all future reconciliations for this
          client.
        </div>
      </CardContent>
    </Card>
  );
}
