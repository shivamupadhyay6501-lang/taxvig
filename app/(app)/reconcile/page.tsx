"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, FileSpreadsheet, Settings, Sliders } from "lucide-react";
import { parseExcelFile, getExcelHeaders } from "@/lib/excel-parser";
import { ColumnMapperUI } from "@/components/column-mapper-ui";
import { ClientAutoDetector } from "@/components/client-auto-detector";
import { CustomKeywordManager } from "@/components/custom-keyword-manager";
import { ReconciliationSettingsUI } from "@/components/reconciliation-settings-ui";
import { ReconciliationProgress } from "@/components/reconciliation-progress";
import { loadSavedMapping, saveMappingToDatabase } from "@/lib/saved-mappings";
import { convertToStandardFormat } from "@/lib/column-mapper";
import { autoDetectClient, autoCreateClient, DetectedClient } from "@/lib/gstin-detector";
import { loadCustomKeywords, getEnhancedMappingDictionary } from "@/lib/custom-keywords";

export default function SmartReconcilePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [period, setPeriod] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  
  const [step, setStep] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [showKeywordSettings, setShowKeywordSettings] = useState(false);
  const [showReconSettings, setShowReconSettings] = useState(false);
  const [clientName, setClientName] = useState<string>("");
  
  // Progress tracking
  const [progressStage, setProgressStage] = useState<'uploading' | 'parsing' | 'matching' | 'saving' | 'complete'>('uploading');
  const [progressMessage, setProgressMessage] = useState('');
  
  // File upload state
  const [tallyFile, setTallyFile] = useState<File | null>(null);
  const [gstr2bFile, setGstr2bFile] = useState<File | null>(null);
  const [tallyHeaders, setTallyHeaders] = useState<string[]>([]);
  const [gstr2bHeaders, setGstr2bHeaders] = useState<string[]>([]);
  const [tallyRawData, setTallyRawData] = useState<any[]>([]);
  const [gstr2bRawData, setGstr2bRawData] = useState<any[]>([]);
  
  // Auto-detection state
  const [detectedClient, setDetectedClient] = useState<DetectedClient | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  
  // Column mapping state
  const [tallyMapping, setTallyMapping] = useState<Record<string, string>>({});
  const [gstr2bMapping, setGstr2bMapping] = useState<Record<string, string>>({});
  const [savedTallyMapping, setSavedTallyMapping] = useState<Record<string, string> | null>(null);
  const [savedGstr2bMapping, setSavedGstr2bMapping] = useState<Record<string, string> | null>(null);
  const [customDictionary, setCustomDictionary] = useState<any>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user?.id) {
      loadUserCustomKeywords();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const loadUserCustomKeywords = async () => {
    if (!user) return;
    const keywords = await loadCustomKeywords(user.id);
    const enhanced = getEnhancedMappingDictionary(keywords);
    setCustomDictionary(enhanced);
  };

  const handleTallyUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setTallyFile(file);
    try {
      const headers = await getExcelHeaders(file);
      const rawData = await parseExcelFile(file);
      setTallyHeaders(headers);
      setTallyRawData(rawData);
    } catch (error) {
      alert("Error reading file");
    }
  };

  const handleGSTR2BUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setGstr2bFile(file);
    try {
      const headers = await getExcelHeaders(file);
      const rawData = await parseExcelFile(file);
      setGstr2bHeaders(headers);
      setGstr2bRawData(rawData);
    } catch (error) {
      alert("Error reading file");
    }
  };

  const handleReconcileClick = async () => {
    if (!user || !tallyRawData.length) return;

    // Auto-detect client from GSTIN
    const gstinColumn = tallyHeaders.find(h => 
      h.toLowerCase().includes('gstin') || 
      h.toLowerCase().includes('gst')
    );

    if (gstinColumn && tallyRawData.length > 0) {
      const detected = await autoDetectClient(user.id, tallyRawData, gstinColumn);
      setDetectedClient(detected);
      
      if (detected && detected.existingClient) {
        // Auto-load saved mappings and proceed
        const tallyMap = await loadSavedMapping(detected.existingClient.id, 'tally');
        const gstr2bMap = await loadSavedMapping(detected.existingClient.id, 'gstr2b');
        setSavedTallyMapping(tallyMap);
        setSavedGstr2bMapping(gstr2bMap);
        setSelectedClientId(detected.existingClient.id);
      }
    }

    setStep(2);
  };

  const handleClientConfirmed = async (clientId: string) => {
    setSelectedClientId(clientId);
    
    // Load client name
    try {
      const response = await fetch(`/api/clients/${clientId}/details`);
      if (response.ok) {
        const data = await response.json();
        if (data.client) {
          setClientName(data.client.legal_name);
        }
      }
    } catch (error) {
      console.error('Error loading client details:', error);
    }
    
    // Load saved mappings for this client
    const tallyMap = await loadSavedMapping(clientId, 'tally');
    const gstr2bMap = await loadSavedMapping(clientId, 'gstr2b');
    setSavedTallyMapping(tallyMap);
    setSavedGstr2bMapping(gstr2bMap);
    
    setStep(2);
  };

  const handleCreateNewClient = async (gstin: string, legalName: string) => {
    if (!user) return null;
    
    const newClient = await autoCreateClient(user.id, gstin, legalName);
    return newClient?.id || null;
  };

  const handleTallyMappingConfirmed = (mapping: Record<string, string>) => {
    setTallyMapping(mapping);
  };

  const handleGstr2bMappingConfirmed = (mapping: Record<string, string>) => {
    setGstr2bMapping(mapping);
  };

  const handleSaveTallyMapping = async (mapping: Record<string, string>) => {
    if (user && selectedClientId) {
      await saveMappingToDatabase(user.id, selectedClientId, 'tally', mapping);
    }
  };

  const handleSaveGstr2bMapping = async (mapping: Record<string, string>) => {
    if (user && selectedClientId) {
      await saveMappingToDatabase(user.id, selectedClientId, 'gstr2b', mapping);
    }
  };

  const handleStartReconciliation = async () => {
    if (!tallyRawData.length || !gstr2bRawData.length || !selectedClientId) return;

    try {
      setProcessing(true);
      setProgressStage('parsing');
      setProgressMessage('Converting data format...');

      // Convert to standard format
      const tallyStandard = convertToStandardFormat(tallyRawData, tallyMapping);
      const gstr2bStandard = convertToStandardFormat(gstr2bRawData, gstr2bMapping);

      setProgressStage('matching');
      setProgressMessage('Preparing data for V2 engine...');

      // Map to final structure
      const tallyData = tallyStandard.map((row: any) => ({
        invoiceNumber: String(row.invoice_no || ''),
        invoiceDate: String(row.invoice_date || ''),
        vendorGSTIN: String(row.vendor_gstin || ''),
        vendorName: String(row.vendor_name || ''),
        taxableValue: parseFloat(row.taxable_value) || 0,
        cgst: parseFloat(row.cgst) || 0,
        sgst: parseFloat(row.sgst) || 0,
        igst: parseFloat(row.igst) || 0,
        totalTax: (parseFloat(row.cgst) || 0) + (parseFloat(row.sgst) || 0) + (parseFloat(row.igst) || 0),
        totalAmount: (parseFloat(row.taxable_value) || 0) + (parseFloat(row.cgst) || 0) + (parseFloat(row.sgst) || 0) + (parseFloat(row.igst) || 0),
      }));

      const gstr2bData = gstr2bStandard.map((row: any) => ({
        invoiceNumber: String(row.invoice_no || ''),
        invoiceDate: String(row.invoice_date || ''),
        supplierGSTIN: String(row.vendor_gstin || ''),
        supplierName: String(row.vendor_name || ''),
        taxableValue: parseFloat(row.taxable_value) || 0,
        cgst: parseFloat(row.cgst) || 0,
        sgst: parseFloat(row.sgst) || 0,
        igst: parseFloat(row.igst) || 0,
        totalTax: (parseFloat(row.cgst) || 0) + (parseFloat(row.sgst) || 0) + (parseFloat(row.igst) || 0),
        pos: String(row.pos || ''),
      }));

      setProgressStage('saving');
      setProgressMessage('Getting upload URLs...');

      // Step 1: Get presigned URLs from backend
      const tallyKey = `clients/${selectedClientId}/${period}/tally.json`;
      const gstr2bKey = `clients/${selectedClientId}/${period}/gstr2b.json`;

      const [tallyUrlRes, gstr2bUrlRes] = await Promise.all([
        fetch('/api/r2-presigned-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: tallyKey }),
        }),
        fetch('/api/r2-presigned-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: gstr2bKey }),
        }),
      ]);

      if (!tallyUrlRes.ok || !gstr2bUrlRes.ok) {
        throw new Error('Failed to get upload URLs');
      }

      const { uploadUrl: tallyUploadUrl } = await tallyUrlRes.json();
      const { uploadUrl: gstr2bUploadUrl } = await gstr2bUrlRes.json();

      // Step 2: Upload directly to R2 from browser (bypasses Vercel 4.5MB limit!)
      setProgressMessage('Uploading directly to R2 storage...');
      
      const [tallyUpload, gstr2bUpload] = await Promise.all([
        fetch(tallyUploadUrl, {
          method: 'PUT',
          body: JSON.stringify(tallyData),
          headers: { 
            'Content-Type': 'application/json',
          },
        }),
        fetch(gstr2bUploadUrl, {
          method: 'PUT',
          body: JSON.stringify(gstr2bData),
          headers: { 
            'Content-Type': 'application/json',
          },
        }),
      ]);

      if (!tallyUpload.ok || !gstr2bUpload.ok) {
        throw new Error('Failed to upload to R2. Check CORS settings in R2_CORS_SETUP.md');
      }

      // Step 3: Save URLs to database
      setProgressMessage('Saving metadata...');
      
      const response = await fetch('/api/period-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: selectedClientId,
          period: period,
          tally_data_url: `r2://taxvig/${tallyKey}`,
          govt_data_2b_url: `r2://taxvig/${gstr2bKey}`,
        }),
      });

      if (!response.ok) throw new Error('Failed to save metadata');

      setProgressStage('complete');
      setProgressMessage('Upload complete! Redirecting to results...');

      setTimeout(() => {
        router.push(`/reconcile/results?client=${selectedClientId}&period=${period}`);
      }, 500);
    } catch (error: any) {
      alert('Error processing files: ' + error.message);
      setProcessing(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Smart Reconcile</h1>
          <p className="text-muted-foreground">
            Upload both files, then click Reconcile • Powered by V2 High-Performance Engine ⚡
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowKeywordSettings(!showKeywordSettings)}
          >
            <Settings className="h-4 w-4 mr-2" />
            Custom Keywords
          </Button>
          {selectedClientId && (
            <Button
              variant="outline"
              onClick={() => setShowReconSettings(!showReconSettings)}
            >
              <Sliders className="h-4 w-4 mr-2" />
              Tolerance Settings
            </Button>
          )}
        </div>
      </div>

      {/* Custom Keywords Manager */}
      {showKeywordSettings && user && (
        <CustomKeywordManager
          userId={user.id}
          onKeywordsUpdated={loadUserCustomKeywords}
        />
      )}

      {/* Reconciliation Settings */}
      {showReconSettings && user && selectedClientId && (
        <ReconciliationSettingsUI
          userId={user.id}
          clientId={selectedClientId}
          clientName={clientName}
          onSettingsSaved={() => setShowReconSettings(false)}
        />
      )}

      {/* Step 1: Upload Both Files Side by Side */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Purchase Register Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileSpreadsheet className="h-5 w-5" />
                  Purchase Register
                </CardTitle>
                <CardDescription>Tally/Books export</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleTallyUpload}
                    className="hidden"
                    id="tally-upload"
                  />
                  <label htmlFor="tally-upload" className="cursor-pointer">
                    <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    {tallyFile ? (
                      <div>
                        <p className="font-medium text-green-500">✓ {tallyFile.name}</p>
                        <p className="text-sm text-muted-foreground">Click to change</p>
                      </div>
                    ) : (
                      <div>
                        <p className="font-medium">Drop file or click</p>
                        <p className="text-sm text-muted-foreground">Excel or CSV</p>
                      </div>
                    )}
                  </label>
                </div>
              </CardContent>
            </Card>

            {/* GSTR-2B Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileSpreadsheet className="h-5 w-5" />
                  GSTR-2B
                </CardTitle>
                <CardDescription>From GST Portal</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleGSTR2BUpload}
                    className="hidden"
                    id="gstr2b-upload"
                  />
                  <label htmlFor="gstr2b-upload" className="cursor-pointer">
                    <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    {gstr2bFile ? (
                      <div>
                        <p className="font-medium text-green-500">✓ {gstr2bFile.name}</p>
                        <p className="text-sm text-muted-foreground">Click to change</p>
                      </div>
                    ) : (
                      <div>
                        <p className="font-medium">Drop file or click</p>
                        <p className="text-sm text-muted-foreground">Excel or CSV</p>
                      </div>
                    )}
                  </label>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Reconcile Button */}
          {tallyFile && gstr2bFile && (
            <Button 
              onClick={handleReconcileClick} 
              className="w-full" 
              size="lg"
            >
              Reconcile Now
            </Button>
          )}
        </div>
      )}

      {/* Step 2: Auto-Detection & Mapping */}
      {step === 2 && (
        <div className="space-y-6">
          {/* Auto-Detected Client */}
          {detectedClient && !selectedClientId && (
            <ClientAutoDetector
              detectedClient={detectedClient}
              onClientConfirmed={handleClientConfirmed}
              onCreateNewClient={handleCreateNewClient}
            />
          )}

          {/* Column Mapping (shows after client confirmed) */}
          {selectedClientId && (
            <>
              <ColumnMapperUI
                fileType="tally"
                excelHeaders={tallyHeaders}
                rawData={tallyRawData}
                savedMapping={savedTallyMapping || undefined}
                customDictionary={customDictionary}
                onMappingConfirmed={handleTallyMappingConfirmed}
                onSaveMapping={handleSaveTallyMapping}
              />

              <ColumnMapperUI
                fileType="gstr2b"
                excelHeaders={gstr2bHeaders}
                rawData={gstr2bRawData}
                savedMapping={savedGstr2bMapping || undefined}
                customDictionary={customDictionary}
                onMappingConfirmed={handleGstr2bMappingConfirmed}
                onSaveMapping={handleSaveGstr2bMapping}
              />

              {processing ? (
                <ReconciliationProgress
                  stage={progressStage}
                  message={progressMessage}
                />
              ) : (
                <Button 
                  onClick={handleStartReconciliation} 
                  className="w-full" 
                  size="lg"
                  disabled={!Object.keys(tallyMapping).length || !Object.keys(gstr2bMapping).length}
                >
                  Start Reconciliation
                </Button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
