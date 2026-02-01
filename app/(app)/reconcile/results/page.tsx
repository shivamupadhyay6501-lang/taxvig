"use client";

import { useState, useEffect, Suspense } from "react";
import { useAuth } from "@/components/auth-provider";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  TrendingUp,
  Download,
  MessageSquare,
  Zap,
  FileJson,
  CheckSquare
} from "lucide-react";
import { useReconciliationWorker } from "@/hooks/use-reconciliation-worker";
import { ReconciliationProgressV2 } from "@/components/reconciliation-progress-v2";
import { ReconciliationSettings, DEFAULT_SETTINGS } from "@/types/reconciliation-settings";
import { 
  getIMSRecommendation, 
  calculateIMSSummary, 
  generateGSTNBulkJSON,
  handleBulkIMSAction,
  IMSAction 
} from "@/lib/ims-actions";
import { mutate } from 'swr'; // For cache invalidation

function ReconcileResultsContent() {
  interface ReconciliationResult {
    id: string;
    invoiceNumber: string;
    status: 'perfect' | 'partial' | 'missing_in_portal' | 'missing_in_books';
    tallyData?: any;
    govtData?: any;
    discrepancies?: string[];
    potentialRecovery?: number;
  }

  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const clientId = searchParams.get("client");
  const period = searchParams.get("period");

  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<ReconciliationResult[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [client, setClient] = useState<any>(null);
  const [tallyData, setTallyData] = useState<any[]>([]);
  const [govtData, setGovtData] = useState<any[]>([]);
  const [settings, setSettings] = useState<ReconciliationSettings | null>(null);
  const [displayLimit, setDisplayLimit] = useState(100); // Only show 100 rows initially
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [completionMessage, setCompletionMessage] = useState<string>('');
  const [hasSavedResults, setHasSavedResults] = useState(false); // Track if results already saved
  
  // IMS Actions State
  const [imsActions, setImsActions] = useState<Map<string, IMSAction>>(new Map());
  const [showIMSPanel, setShowIMSPanel] = useState(false);
  
  // V2 Reconciliation Hook with Web Worker (non-blocking!)
  const {
    isRunning,
    progress,
    results: v2Results,
    summary: v2Summary,
    error: v2Error,
    chunkInfo,
    startReconciliation,
    reset
  } = useReconciliationWorker();

  // Cleanup old sessionStorage flags on mount
  useEffect(() => {
    const cleanupOldFlags = () => {
      try {
        const keys = Object.keys(sessionStorage);
        const oneHourAgo = Date.now() - 3600000;
        
        keys.forEach(key => {
          if (key.startsWith('processed-')) {
            const timeKey = key + '-time';
            const timestamp = sessionStorage.getItem(timeKey);
            
            if (!timestamp || parseInt(timestamp) < oneHourAgo) {
              sessionStorage.removeItem(key);
              sessionStorage.removeItem(timeKey);
            }
          }
        });
        
        console.log('🧹 Cleaned up old processed flags');
      } catch (error) {
        console.warn('Failed to cleanup sessionStorage:', error);
      }
    };
    
    cleanupOldFlags();
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user?.id && clientId) {
      fetchClient();
      
      // Check if this is a new reconciliation with data in sessionStorage
      const mode = searchParams.get("mode");
      if (mode === 'new') {
        loadPendingReconciliation();
      } else {
        loadDataAndSettings();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, clientId]);

  useEffect(() => {
    // Only process when reconciliation is COMPLETE (not running anymore)
    if (!isRunning && v2Results && v2Summary && v2Results.length > 0 && !hasSavedResults) {
      // Clear existing results first to avoid duplicates
      setResults([]);
      setLoading(true);
      
      // Process in batches to keep UI responsive
      const batchSize = 100;
      let currentIndex = 0;
      const allDisplayResults: ReconciliationResult[] = [];
      
      const processBatch = () => {
        const batch = v2Results.slice(currentIndex, currentIndex + batchSize);
        const displayBatch: ReconciliationResult[] = batch.map(r => ({
          id: r.id,
          invoiceNumber: r.invoiceNumber,
          status: r.status,
          tallyData: r.tallyData ? {
            amount: r.tallyData.totalAmount,
            vendor: r.tallyData.vendorName,
            vendorGSTIN: r.tallyData.vendorGSTIN,
            invoiceDate: r.tallyData.invoiceDate,
          } : undefined,
          govtData: r.govtData ? {
            amount: r.govtData.totalTax + r.govtData.taxableValue,
            vendor: r.govtData.supplierName,
            supplierGSTIN: r.govtData.supplierGSTIN,
            invoiceDate: r.govtData.invoiceDate,
            pos: r.govtData.pos,
          } : undefined,
          discrepancies: r.discrepancies,
          potentialRecovery: r.potentialRecovery,
        }));
        
        // Accumulate in local array
        allDisplayResults.push(...displayBatch);
        
        // Update state with accumulated results
        setResults([...allDisplayResults]);
        
        currentIndex += batchSize;
        
        // Schedule next batch if more results
        if (currentIndex < v2Results.length) {
          requestAnimationFrame(processBatch);
        } else {
          // All results processed
          setLoading(false);
          console.log(`✅ All ${v2Results.length} results rendered`);
          
          // Save to database ONLY ONCE after all rendering complete
          setHasSavedResults(true);
          saveResultsToDatabase(v2Results, v2Summary);
        }
      };
      
      // Start processing batches
      processBatch();
    }
  }, [isRunning, v2Results, v2Summary]); // Removed hasSavedResults from dependencies

  const fetchClient = async () => {
    try {
      const response = await fetch(`/api/clients/${clientId}/details`);
      if (!response.ok) throw new Error('Failed to fetch client');
      
      const data = await response.json();
      setClient(data.client);
    } catch (error: any) {
      console.error("Error fetching client:", error.message);
    }
  };

  const loadPendingReconciliation = async () => {
    try {
      console.log('🚀 Loading pending reconciliation from IndexedDB');
      
      const dbName = 'taxvig-temp';
      const storeName = 'reconciliation';
      const key = `${clientId}-${period}`;

      const request = indexedDB.open(dbName, 1);

      request.onsuccess = async (event: any) => {
        const db = event.target.result;
        
        if (!db.objectStoreNames.contains(storeName)) {
          console.warn('No pending reconciliation found');
          db.close();
          loadDataAndSettings();
          return;
        }

        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const getRequest = store.get(key);

        getRequest.onsuccess = async () => {
          const data = getRequest.result;
          
          if (!data) {
            console.warn('No data found for this client/period');
            db.close();
            loadDataAndSettings();
            return;
          }

          const { tallyData, gstr2bData, timestamp } = data;
          
          // Check if data is stale (older than 10 minutes)
          if (Date.now() - timestamp > 10 * 60 * 1000) {
            console.warn('Pending reconciliation data is stale');
            store.delete(key);
            db.close();
            loadDataAndSettings();
            return;
          }

          console.log(`✅ Found fresh data: ${tallyData.length} Tally + ${gstr2bData.length} GSTR-2B`);
          
          // Delete from IndexedDB after reading
          const deleteTransaction = db.transaction([storeName], 'readwrite');
          const deleteStore = deleteTransaction.objectStore(storeName);
          deleteStore.delete(key);
          
          deleteTransaction.oncomplete = () => {
            db.close();
            console.log('🗑️ Cleaned up IndexedDB');
          };

          // Load settings
          const settingsResponse = await fetch(`/api/reconciliation-settings?client_id=${clientId}`);
          let reconSettings: ReconciliationSettings;
          
          if (settingsResponse.ok) {
            const settingsData = await settingsResponse.json();
            reconSettings = settingsData.settings;
          } else {
            reconSettings = {
              ...DEFAULT_SETTINGS,
              client_id: clientId || '',
            };
          }
          
          setSettings(reconSettings);
          setTallyData(tallyData);
          setGovtData(gstr2bData);
          setLoading(false);

          // Start reconciliation immediately
          console.log('🔥 Starting immediate reconciliation');
          startReconciliation(tallyData, gstr2bData, reconSettings);
        };

        getRequest.onerror = () => {
          console.error('Error reading from IndexedDB');
          db.close();
          loadDataAndSettings();
        };
      };

      request.onerror = () => {
        console.error('Error opening IndexedDB');
        loadDataAndSettings();
      };
      
    } catch (error: any) {
      console.error('Error loading pending reconciliation:', error.message);
      loadDataAndSettings();
    }
  };

  const loadDataAndSettings = async () => {
    try {
      console.log(`🔍 Loading data for client ${clientId}, period ${period}`);
      
      // Fetch period data with timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
      
      const response = await fetch(`/api/period-data/${clientId}/${period}`, {
        signal: controller.signal
      }).catch(err => {
        if (err.name === 'AbortError') {
          console.warn('⏱️ Request timeout - data is taking longer than expected');
        } else {
          console.error('❌ Fetch failed:', err.message);
        }
        return null;
      });
      
      clearTimeout(timeoutId);

      if (!response || !response.ok) {
        console.warn("⚠️ No data found or request failed");
        setLoading(false);
        return;
      }

      const { periodData } = await response.json();
      console.log('📦 Period data loaded:', {
        hasResults: !!periodData.reconciliation_results,
        hasSummary: !!periodData.reconciliation_summary,
        hasTally: !!periodData.tally_data,
        hasGovt: !!periodData.govt_data_2b,
        tallyLength: periodData.tally_data?.length || 0,
        govtLength: periodData.govt_data_2b?.length || 0,
        resultsLength: periodData.reconciliation_results?.length || 0,
      });

      // Check if results already exist
      if (periodData.reconciliation_results && periodData.reconciliation_results.length > 0) {
        console.log('✅ Using existing results from database:', periodData.reconciliation_results.length, 'results');
        const displayResults: ReconciliationResult[] = periodData.reconciliation_results.map((r: any) => ({
          id: r.id,
          invoiceNumber: r.invoiceNumber,
          status: r.status,
          tallyData: r.tallyData ? {
            amount: r.tallyData.totalAmount,
            vendor: r.tallyData.vendorName,
          } : undefined,
          govtData: r.govtData ? {
            amount: r.govtData.totalTax + r.govtData.taxableValue,
            vendor: r.govtData.supplierName,
          } : undefined,
          discrepancies: r.discrepancies,
          potentialRecovery: r.potentialRecovery,
        }));
        console.log('✅ Mapped', displayResults.length, 'results for display');
        setResults(displayResults);
        setLoading(false);
        console.log('✅ Results set, loading=false');
        return;
      }

      console.log('⚠️ No existing results found, checking for raw data...');

      // If no results but we have raw data, try to reconcile
      // Check if we should auto-run reconciliation
      // Only auto-run if mode=new (from reconcile page with fresh data)
      const mode = searchParams.get("mode");
      
      if (periodData.tally_data?.length > 0 && periodData.govt_data_2b?.length > 0 && mode === 'new') {
        console.log('🔄 No saved results, will run reconciliation (mode=new)');
        
        // Load settings
        const settingsResponse = await fetch(`/api/reconciliation-settings?client_id=${clientId}`);
        let reconSettings: ReconciliationSettings;
        
        if (settingsResponse.ok) {
          const settingsData = await settingsResponse.json();
          reconSettings = settingsData.settings;
          console.log('⚙️ Loaded custom settings:', reconSettings);
        } else {
          reconSettings = {
            ...DEFAULT_SETTINGS,
            client_id: clientId || '',
          };
          console.log('⚙️ Using default settings:', reconSettings);
        }
        
        setSettings(reconSettings);
        setTallyData(periodData.tally_data || []);
        setGovtData(periodData.govt_data_2b || []);
        setLoading(false);

        // Auto-start reconciliation with V2 engine
        console.log('🚀 Starting reconciliation with settings:', {
          amount_tolerance_type: reconSettings.amount_tolerance_type,
          amount_tolerance_value: reconSettings.amount_tolerance_value,
          date_tolerance_days: reconSettings.date_tolerance_days,
          match_tax_components: reconSettings.match_tax_components,
          ignore_below_amount: reconSettings.ignore_below_amount,
        });
        startReconciliation(periodData.tally_data, periodData.govt_data_2b, reconSettings);
      } else if (periodData.tally_data?.length > 0 && periodData.govt_data_2b?.length > 0) {
        console.log('ℹ️ Raw data exists but mode != new, not auto-running reconciliation');
        setLoading(false);
      } else {
        console.warn('⚠️ No data available for reconciliation');
        setLoading(false);
      }
    } catch (error: any) {
      console.error("❌ Error loading data:", error.message);
      setLoading(false);
    }
  };

  const saveResultsToDatabase = async (reconResults: any[], summary: any) => {
    const maxRetries = 3;
    setSaveStatus('saving');
    setCompletionMessage('💾 Saving to your history...');
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`💾 Saving results (attempt ${attempt}/${maxRetries}):`, {
          resultsCount: reconResults.length,
          summary,
          hasSummary: !!summary
        });

        // Step 1: Get presigned URL for results upload
        // Use timestamp to make each reconciliation unique
        const timestamp = Date.now();
        const resultsKey = `clients/${clientId}/${period}/results-${timestamp}.json`;
        
        const urlResponse = await fetch('/api/r2-presigned-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: resultsKey }),
        });

        if (!urlResponse.ok) {
          throw new Error('Failed to get upload URL');
        }

        const { uploadUrl } = await urlResponse.json();

        // Step 2: Upload results to R2
        const uploadResponse = await fetch(uploadUrl, {
          method: 'PUT',
          body: JSON.stringify({
            reconciliation_results: reconResults,
            reconciliation_summary: summary,
            timestamp: new Date().toISOString(),
          }),
          headers: { 'Content-Type': 'application/json' },
        });

        if (!uploadResponse.ok) {
          throw new Error('Failed to upload results to R2');
        }

        // Step 3: Save URL and summary to database
        console.log('💾 Saving to database:', {
          results_url: `r2://taxvig/${resultsKey}`,
          reconciliation_summary: summary,
        });
        
        const dbResponse = await fetch(`/api/period-data/${clientId}/${period}/results`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            results_url: `r2://taxvig/${resultsKey}`,
            reconciliation_summary: summary,
          }),
        });

        if (!dbResponse.ok) {
          const errorText = await dbResponse.text();
          throw new Error(`Database save failed: ${errorText}`);
        }

        const dbResult = await dbResponse.json();
        console.log('✅ Successfully saved to database:', dbResult);
        
        // Step 4: Invalidate ALL caches (server + client)
        Promise.all([
          fetch(`/api/cache/invalidate?key=history:${clientId}`, { method: 'POST' })
            .catch(err => console.warn('Cache invalidation failed:', err)),
          fetch(`/api/cache/invalidate?key=period_data`, { method: 'POST' })
            .catch(err => console.warn('Dashboard cache invalidation failed:', err)),
        ]);
        
        // Wait a moment for database to commit
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Invalidate SWR client-side cache (force fresh fetch)
        // Use the base URL that SWR hook uses, then force revalidate
        await mutate(`/api/clients/${clientId}/history`, null, { revalidate: true });
        await mutate(`/api/clients/${clientId}/details`, null, { revalidate: true });
        await mutate('/api/dashboard', null, { revalidate: true });
        console.log('🔄 Client cache cleared and revalidating');
        
        // Step 5: Clear raw data (non-critical, non-blocking)
        fetch(`/api/period-data/${clientId}/${period}/clear-raw`, { method: 'PATCH' })
          .catch(err => console.warn('Clear raw data failed (non-critical):', err));
        
        // Success!
        setSaveStatus('saved');
        setCompletionMessage(`✅ Saved to history! ${reconResults.length.toLocaleString()} invoices processed in ${((Date.now() - timestamp) / 1000).toFixed(1)}s`);
        
        // Auto-hide message after 5 seconds
        setTimeout(() => setCompletionMessage(''), 5000);
        
        return;
        
      } catch (error: any) {
        console.error(`❌ Save attempt ${attempt}/${maxRetries} failed:`, error.message);
        
        if (attempt === maxRetries) {
          // Final attempt failed
          setSaveStatus('error');
          setCompletionMessage('❌ Failed to save. Please check your connection and try again.');
          
          try {
            localStorage.setItem('backup-results-' + clientId + '-' + period, JSON.stringify({
              results: reconResults,
              summary,
              timestamp: Date.now(),
            }));
            console.log('💾 Results backed up locally');
          } catch (backupError) {
            console.error('Failed to backup locally:', backupError);
          }
        } else {
          // Wait before retry
          setCompletionMessage(`⚠️ Retrying ${attempt}/${maxRetries}...`);
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }
    }
  };

  const handleRerun = () => {
    if (tallyData.length > 0 && govtData.length > 0 && settings) {
      reset();
      setResults([]);
      setHasSavedResults(false); // Reset save flag for new reconciliation
      setSaveStatus('idle');
      setCompletionMessage('');
      startReconciliation(tallyData, govtData, settings);
    }
  };

  // IMS Action Handlers
  const handleIMSActionChange = (invoiceId: string, action: IMSAction) => {
    setImsActions(prev => {
      const newActions = new Map(prev);
      newActions.set(invoiceId, action);
      return newActions;
    });
  };

  const handleBulkAccept = (criteria: 'perfect' | 'partial' | 'all_recommended') => {
    const bulkActions = handleBulkIMSAction(results, criteria, 'ACCEPT');
    setImsActions(prev => {
      const newActions = new Map(prev);
      bulkActions.forEach((action, id) => newActions.set(id, action));
      return newActions;
    });
  };

  const handleExportGSTNJSON = () => {
    const json = generateGSTNBulkJSON(results, imsActions, client?.gstin || '');
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ims-actions-${clientId}-${period}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const imsSummary = calculateIMSSummary(results, imsActions);

  const summary = {
    total: results.length,
    perfect: results.filter(r => r.status === 'perfect').length,
    partial: results.filter(r => r.status === 'partial').length,
    missingInPortal: results.filter(r => r.status === 'missing_in_portal').length,
    missingInBooks: results.filter(r => r.status === 'missing_in_books').length,
    potentialRecovery: results
      .filter(r => r.status === 'missing_in_portal')
      .reduce((sum, r) => sum + (r.potentialRecovery || 0), 0),
  };

  const filteredResults = filter === "all" 
    ? results 
    : results.filter(r => r.status === filter);
  
  // Limit displayed results for performance
  const displayedResults = filteredResults.slice(0, displayLimit);
  const hasMore = filteredResults.length > displayLimit;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'perfect':
        return <Badge className="bg-green-500"><CheckCircle2 className="h-3 w-3 mr-1" />Perfect Match</Badge>;
      case 'partial':
        return <Badge className="bg-orange-500"><AlertTriangle className="h-3 w-3 mr-1" />Partial Match</Badge>;
      case 'missing_in_portal':
        return <Badge className="bg-red-500"><XCircle className="h-3 w-3 mr-1" />Missing in Portal</Badge>;
      case 'missing_in_books':
        return <Badge variant="secondary"><XCircle className="h-3 w-3 mr-1" />Missing in Books</Badge>;
      default:
        return null;
    }
  };

  const handleWhatsAppReminder = (result: ReconciliationResult) => {
    const vendor = result.tallyData?.vendor || "Vendor";
    const invoice = result.invoiceNumber;
    const amount = result.potentialRecovery || 0;
    
    const message = `Dear ${vendor},\n\nWe noticed that Invoice ${invoice} (₹${amount.toLocaleString('en-IN')}) has not been uploaded to the GST Portal.\n\nPlease upload it at the earliest to avoid ITC loss.\n\nRegards,\n${client?.legal_name}`;
    
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (loading && !isRunning && results.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Show message if no data and not loading
  if (!loading && !isRunning && results.length === 0 && !v2Error) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 space-y-4">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary/20 border-t-primary"></div>
          <Zap className="h-8 w-8 text-primary absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold">Starting Reconciliation</h2>
          <p className="text-muted-foreground max-w-md">
            Loading data from R2 storage and preparing reconciliation engine...
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mt-4">
            <div className="animate-pulse">●</div>
            <span>Please wait...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            Reconciliation Results
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              <Zap className="h-3 w-3 mr-1" />
              V2 Engine
            </Badge>
          </h1>
          <p className="text-muted-foreground">
            {client?.legal_name} - {period}
          </p>
        </div>
        <div className="flex gap-2">
          {(results.length > 0 || v2Results) && tallyData.length > 0 && govtData.length > 0 && (
            <Button 
              variant="outline" 
              onClick={handleRerun}
              disabled={isRunning}
              className="border-orange-500 text-orange-600 hover:bg-orange-50"
            >
              <Zap className="mr-2 h-4 w-4" />
              Re-run Reconciliation
            </Button>
          )}
          <Button variant="outline" onClick={() => setShowIMSPanel(!showIMSPanel)}>
            <FileJson className="mr-2 h-4 w-4" />
            IMS Actions
          </Button>
          <Button 
            variant="outline"
            onClick={() => {
              try {
                console.log('📊 Exporting:', {
                  resultsCount: results.length,
                  summary,
                  client: client?.legal_name,
                  period
                });
                const { exportToExcel } = require('@/lib/excel-export');
                const filename = exportToExcel(results, summary, client?.legal_name || 'Client', period || '');
                console.log(`✅ Exported: ${filename}`);
              } catch (error) {
                console.error('Export failed:', error);
                alert('Export failed. Please try again.');
              }
            }}
          >
            <Download className="mr-2 h-4 w-4" />
            Export Results
          </Button>
        </div>
      </div>

      {/* Completion Message */}
      {completionMessage && (
        <Card className={`border-2 ${
          saveStatus === 'saved' ? 'border-green-500 bg-green-50' :
          saveStatus === 'error' ? 'border-red-500 bg-red-50' :
          'border-blue-500 bg-blue-50'
        }`}>
          <CardContent className="p-4">
            <p className={`font-medium ${
              saveStatus === 'saved' ? 'text-green-800' :
              saveStatus === 'error' ? 'text-red-800' :
              'text-blue-800'
            }`}>
              {completionMessage}
            </p>
          </CardContent>
        </Card>
      )}

      {/* V2 Progress Display */}
      {isRunning && progress && (
        <ReconciliationProgressV2 
          progress={progress} 
          showDetails={true} 
          chunkInfo={chunkInfo}
        />
      )}

      {/* Error Display */}
      {v2Error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <p className="text-red-800 font-medium">Error</p>
            <p className="text-red-600">{v2Error}</p>
          </CardContent>
        </Card>
      )}

      {/* Summary Cards */}
      {results.length > 0 && (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card className="border-2 border-green-500/20 bg-gradient-to-br from-green-500/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-500" />
              Potential Recovery
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">
              ₹{summary.potentialRecovery.toLocaleString('en-IN')}
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:bg-accent" onClick={() => setFilter('perfect')}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Perfect Matches</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.perfect}</div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:bg-accent" onClick={() => setFilter('partial')}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Partial Matches</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.partial}</div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:bg-accent" onClick={() => setFilter('missing_in_portal')}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Missing in Portal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.missingInPortal}</div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:bg-accent" onClick={() => setFilter('missing_in_books')}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Missing in Books</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.missingInBooks}</div>
          </CardContent>
        </Card>
      </div>
      )}

      {/* IMS Summary Cards */}
      {showIMSPanel && results.length > 0 && (
        <Card className="border-2 border-blue-500/20 bg-gradient-to-br from-blue-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileJson className="h-5 w-5 text-blue-500" />
              IMS Actions Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4 mb-4">
              <div className="text-center p-4 bg-green-50 rounded-lg border-2 border-green-200">
                <div className="text-3xl font-bold text-green-600">{imsSummary.totalAccepted}</div>
                <div className="text-sm font-medium text-green-700 mb-2">Invoices Accepted</div>
                <div className="text-lg font-semibold text-green-600">
                  ₹{(imsSummary.itcAccepted / 100000).toFixed(2)}L
                </div>
                <div className="text-xs text-muted-foreground">Total Invoice Value</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg border-2 border-red-200">
                <div className="text-3xl font-bold text-red-600">{imsSummary.totalRejected}</div>
                <div className="text-sm font-medium text-red-700 mb-2">Invoices Rejected</div>
                <div className="text-lg font-semibold text-red-600">
                  ₹{(imsSummary.itcRejected / 100000).toFixed(2)}L
                </div>
                <div className="text-xs text-muted-foreground">Fraud Prevented</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg border-2 border-orange-200">
                <div className="text-3xl font-bold text-orange-600">{imsSummary.totalPending}</div>
                <div className="text-sm font-medium text-orange-700 mb-2">Under Review</div>
                <div className="text-lg font-semibold text-orange-600">
                  ₹{(imsSummary.itcPending / 100000).toFixed(2)}L
                </div>
                <div className="text-xs text-muted-foreground">Needs Verification</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg border-2 border-gray-200">
                <div className="text-3xl font-bold text-gray-600">{imsSummary.totalNotIn2B}</div>
                <div className="text-sm font-medium text-gray-700 mb-2">Not in Portal</div>
                <div className="text-xs text-muted-foreground mt-2">Vendor hasn't uploaded</div>
                <div className="text-xs text-muted-foreground">Send reminders!</div>
              </div>
            </div>
            
            <div className="flex gap-2 flex-wrap">
              {/* Smart buttons based on what's visible */}
              {summary.perfect > 0 && (
                <Button onClick={() => handleBulkAccept('perfect')} variant="default" size="sm">
                  <CheckSquare className="h-4 w-4 mr-2" />
                  Accept All Perfect ({summary.perfect})
                </Button>
              )}
              
              {summary.partial > 0 && (
                <>
                  <Button 
                    onClick={() => {
                      // Accept partial matches with small differences
                      const actions = new Map<string, IMSAction>();
                      results.filter(r => r.status === 'partial').forEach(r => {
                        const rec = getIMSRecommendation(r);
                        if (rec.action === 'ACCEPT') actions.set(r.id, 'ACCEPT');
                      });
                      setImsActions(prev => new Map([...prev, ...actions]));
                    }}
                    variant="outline" 
                    size="sm"
                  >
                    <CheckSquare className="h-4 w-4 mr-2" />
                    Accept Safe Partials
                  </Button>
                  <Button 
                    onClick={() => {
                      // Reject risky partial matches
                      const actions = new Map<string, IMSAction>();
                      results.filter(r => r.status === 'partial').forEach(r => {
                        const rec = getIMSRecommendation(r);
                        if (rec.action === 'REJECT') actions.set(r.id, 'REJECT');
                      });
                      setImsActions(prev => new Map([...prev, ...actions]));
                    }}
                    variant="outline" 
                    size="sm"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject Risky Partials
                  </Button>
                </>
              )}
              
              {summary.missingInBooks > 0 && (
                <Button 
                  onClick={() => {
                    // Reject all missing in books
                    const actions = new Map<string, IMSAction>();
                    results.filter(r => r.status === 'missing_in_books').forEach(r => {
                      actions.set(r.id, 'REJECT');
                    });
                    setImsActions(prev => new Map([...prev, ...actions]));
                  }}
                  variant="destructive" 
                  size="sm"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject All Missing in Books ({summary.missingInBooks})
                </Button>
              )}
              
              <Button onClick={handleExportGSTNJSON} variant="outline" size="sm" className="ml-auto">
                <FileJson className="h-4 w-4 mr-2" />
                Export GSTN JSON
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filter Tabs */}
      {results.length > 0 && (
      <div className="flex gap-2">
        <Button 
          variant={filter === 'all' ? 'default' : 'outline'} 
          onClick={() => setFilter('all')}
        >
          All ({summary.total})
        </Button>
        <Button 
          variant={filter === 'perfect' ? 'default' : 'outline'} 
          onClick={() => setFilter('perfect')}
        >
          Perfect ({summary.perfect})
        </Button>
        <Button 
          variant={filter === 'partial' ? 'default' : 'outline'} 
          onClick={() => setFilter('partial')}
        >
          Partial ({summary.partial})
        </Button>
        <Button 
          variant={filter === 'missing_in_portal' ? 'default' : 'outline'} 
          onClick={() => setFilter('missing_in_portal')}
        >
          Missing in Portal ({summary.missingInPortal})
        </Button>
        <Button 
          variant={filter === 'missing_in_books' ? 'default' : 'outline'} 
          onClick={() => setFilter('missing_in_books')}
        >
          Missing in Books ({summary.missingInBooks})
        </Button>
      </div>
      )}

      {/* Results Table */}
      {results.length > 0 && (
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b">
                <tr className="text-left">
                  <th className="p-4 font-medium">Invoice Number</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Vendor</th>
                  <th className="p-4 font-medium">Amount</th>
                  <th className="p-4 font-medium">Recovery</th>
                  {showIMSPanel && <th className="p-4 font-medium">IMS Action</th>}
                  <th className="p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedResults.map((result, index) => (
                  <tr key={`${result.status}-${result.invoiceNumber}-${index}`} className="border-b hover:bg-accent">
                    <td className="p-4 font-mono">{result.invoiceNumber}</td>
                    <td className="p-4">{getStatusBadge(result.status)}</td>
                    <td className="p-4">{result.tallyData?.vendor || result.govtData?.vendor || '-'}</td>
                    <td className="p-4">
                      ₹{(result.tallyData?.amount || result.govtData?.amount || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="p-4">
                      {result.status === 'missing_in_portal' && result.potentialRecovery ? (
                        <span className="text-green-500 font-semibold">
                          ₹{result.potentialRecovery.toLocaleString('en-IN')}
                        </span>
                      ) : result.status === 'partial' && result.discrepancies ? (
                        <span className="text-orange-500 text-sm">
                          Mismatch
                        </span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>
                    {showIMSPanel && (
                      <td className="p-4">
                        {(() => {
                          const recommendation = getIMSRecommendation(result);
                          const currentAction = imsActions.get(result.id) || recommendation.action;
                          
                          if (recommendation.action === 'NOT_IN_2B') {
                            return <Badge variant="secondary">{recommendation.badge}</Badge>;
                          }
                          
                          return (
                            <select
                              value={currentAction}
                              onChange={(e) => handleIMSActionChange(result.id, e.target.value as IMSAction)}
                              className="border rounded px-2 py-1 text-sm"
                            >
                              <option value="ACCEPT">✅ Accept</option>
                              <option value="REJECT">❌ Reject</option>
                              <option value="PENDING">⏳ Pending</option>
                            </select>
                          );
                        })()}
                      </td>
                    )}
                    <td className="p-4">
                      {result.status === 'missing_in_portal' ? (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleWhatsAppReminder(result)}
                        >
                          <MessageSquare className="h-4 w-4 mr-1" />
                          Remind
                        </Button>
                      ) : result.status === 'partial' && result.discrepancies ? (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => alert(`Discrepancies:\n${result.discrepancies?.join('\n')}`)}
                        >
                          View Details
                        </Button>
                      ) : result.status === 'missing_in_books' ? (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => alert('This invoice is in GSTR-2B but not in your books. Please verify and add if genuine.')}
                        >
                          Verify
                        </Button>
                      ) : (
                        <span className="text-muted-foreground text-sm">No action needed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Load More Button */}
          {hasMore && (
            <div className="p-4 border-t text-center">
              <Button 
                onClick={() => setDisplayLimit(prev => prev + 100)}
                variant="outline"
              >
                Load More ({filteredResults.length - displayLimit} remaining)
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      )}
    </div>
  );
}


export default function ReconcileResultsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
      <ReconcileResultsContent />
    </Suspense>
  );
}
