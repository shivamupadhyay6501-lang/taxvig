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
    startReconciliation,
    reset
  } = useReconciliationWorker();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user?.id && clientId) {
      fetchClient();
      loadDataAndSettings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, clientId]);

  useEffect(() => {
    if (v2Results && v2Summary) {
      const displayResults: ReconciliationResult[] = v2Results.map(r => ({
        id: r.id,
        invoiceNumber: r.invoiceNumber,
        status: r.status,
        tallyData: r.tallyData ? {
          amount: r.tallyData.totalAmount,
          vendor: r.tallyData.vendorName,
          vendorGSTIN: r.tallyData.vendorGSTIN,  // ✅ Add GSTIN
          invoiceDate: r.tallyData.invoiceDate,  // ✅ Add date
        } : undefined,
        govtData: r.govtData ? {
          amount: r.govtData.totalTax + r.govtData.taxableValue,
          vendor: r.govtData.supplierName,
          supplierGSTIN: r.govtData.supplierGSTIN,  // ✅ Add GSTIN
          invoiceDate: r.govtData.invoiceDate,      // ✅ Add date
          pos: r.govtData.pos,                      // ✅ Add POS
        } : undefined,
        discrepancies: r.discrepancies,
        potentialRecovery: r.potentialRecovery,
      }));
      
      setResults(displayResults);
      setLoading(false);
      
      // Save results to database
      saveResultsToDatabase(v2Results, v2Summary);
    }
  }, [v2Results, v2Summary]);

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

  const loadDataAndSettings = async () => {
    try {
      // Fetch period data
      const response = await fetch(`/api/period-data/${clientId}/${period}`);
      
      if (!response.ok) {
        console.error("No data found");
        setLoading(false);
        return;
      }

      const { periodData } = await response.json();

      // Check if results already exist
      if (periodData.reconciliation_results && periodData.reconciliation_results.length > 0) {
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
        setResults(displayResults);
        setLoading(false);
        return;
      }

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
      setTallyData(periodData.tally_data || []);
      setGovtData(periodData.govt_data_2b || []);
      setLoading(false);

      // Auto-start reconciliation with V2 engine
      if (periodData.tally_data?.length > 0 && periodData.govt_data_2b?.length > 0) {
        startReconciliation(periodData.tally_data, periodData.govt_data_2b, reconSettings);
      }
    } catch (error: any) {
      console.error("Error loading data:", error.message);
      setLoading(false);
    }
  };

  const saveResultsToDatabase = async (reconResults: any[], summary: any) => {
    try {
      console.log('💾 Saving results to database:', {
        resultsCount: reconResults.length,
        summary,
        hasSummary: !!summary
      });

      // Step 1: Get presigned URL for results upload
      const resultsKey = `clients/${clientId}/${period}/results.json`;
      
      const urlResponse = await fetch('/api/r2-presigned-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: resultsKey }),
      });

      if (!urlResponse.ok) {
        throw new Error('Failed to get upload URL');
      }

      const { uploadUrl } = await urlResponse.json();

      // Step 2: Upload results directly to R2
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        body: JSON.stringify({
          reconciliation_results: reconResults,
          reconciliation_summary: summary,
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
        throw new Error('Failed to save to database');
      }

      console.log('✅ Successfully saved summary to database');
      
      // Clear raw data to save space (keep only results)
      await fetch(`/api/period-data/${clientId}/${period}/clear-raw`, {
        method: 'PATCH',
      });
    } catch (error: any) {
      console.error("Error saving results:", error.message);
    }
  };

  const handleRerun = () => {
    if (tallyData.length > 0 && govtData.length > 0 && settings) {
      reset();
      setResults([]);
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
          <h2 className="text-2xl font-bold">Preparing Reconciliation</h2>
          <p className="text-muted-foreground max-w-md">
            Loading your data and initializing the V2 reconciliation engine...
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mt-4">
            <div className="animate-pulse">●</div>
            <span>This usually takes 5-10 seconds</span>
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
          <Button variant="outline" onClick={() => setShowIMSPanel(!showIMSPanel)}>
            <FileJson className="mr-2 h-4 w-4" />
            IMS Actions
          </Button>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* V2 Progress Display */}
      {isRunning && progress && (
        <ReconciliationProgressV2 progress={progress} showDetails={true} />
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
                {filteredResults.map((result, index) => (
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
