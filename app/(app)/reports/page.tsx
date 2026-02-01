"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  Download, 
  Calendar, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Filter,
  BarChart3,
  FileJson,
  FileSpreadsheet
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface Client {
  id: string;
  name: string;
  gstin: string;
}

interface ReconciliationHistory {
  id: string;
  period: string;
  created_at: string;
  reconciliation_summary: {
    perfectMatches: number;
    partialMatches: number;
    onlyInTally: number;
    onlyInGovt: number;
    totalTally: number;
    totalGovt: number;
    totalTaxableValue: number;
    totalIgst: number;
    totalCgst: number;
    totalSgst: number;
  };
  client_id: string;
  client_name?: string;
}

export default function ReportsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<string>("all");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("all");
  const [history, setHistory] = useState<ReconciliationHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [periods, setPeriods] = useState<string[]>([]);

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    if (clients.length > 0) {
      fetchAllHistory();
    }
  }, [clients]);

  const fetchClients = async () => {
    try {
      const res = await fetch("/api/clients");
      if (res.ok) {
        const data = await res.json();
        setClients(data.clients || []);
      }
    } catch (error) {
      console.error("Failed to fetch clients:", error);
    }
  };

  const fetchAllHistory = async () => {
    setLoading(true);
    try {
      const allHistory: ReconciliationHistory[] = [];
      
      for (const client of clients) {
        const res = await fetch(`/api/clients/${client.id}/history`);
        if (res.ok) {
          const data = await res.json();
          const clientHistory = (data.history || []).map((h: any) => ({
            ...h,
            client_id: client.id,
            client_name: client.name,
          }));
          allHistory.push(...clientHistory);
        }
      }

      allHistory.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setHistory(allHistory);

      // Extract unique periods
      const uniquePeriods = [...new Set(allHistory.map(h => h.period))].sort().reverse();
      setPeriods(uniquePeriods);
    } catch (error) {
      console.error("Failed to fetch history:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = history.filter(h => {
    if (selectedClient !== "all" && h.client_id !== selectedClient) return false;
    if (selectedPeriod !== "all" && h.period !== selectedPeriod) return false;
    return true;
  });

  const aggregateStats = filteredHistory.reduce(
    (acc, h) => {
      const summary = h.reconciliation_summary as any; // Handle both old and new schema
      
      // Calculate discrepancies (handle both old and new property names)
      const missingInPortal = summary.missingInPortal ?? summary.onlyInTally ?? 0;
      const missingInBooks = summary.missingInBooks ?? summary.onlyInGovt ?? 0;
      
      return {
        totalReconciliations: acc.totalReconciliations + 1,
        totalPerfectMatches: acc.totalPerfectMatches + (summary.perfectMatches || 0),
        totalPartialMatches: acc.totalPartialMatches + (summary.partialMatches || 0),
        totalDiscrepancies: acc.totalDiscrepancies + missingInPortal + missingInBooks,
        totalTaxableValue: acc.totalTaxableValue + (summary.totalTaxableValue || 0),
        totalIgst: acc.totalIgst + (summary.totalIgst || 0),
        totalCgst: acc.totalCgst + (summary.totalCgst || 0),
        totalSgst: acc.totalSgst + (summary.totalSgst || 0),
        potentialRecovery: acc.potentialRecovery + (summary.potentialRecovery || 0),
      };
    },
    {
      totalReconciliations: 0,
      totalPerfectMatches: 0,
      totalPartialMatches: 0,
      totalDiscrepancies: 0,
      totalTaxableValue: 0,
      totalIgst: 0,
      totalCgst: 0,
      totalSgst: 0,
      potentialRecovery: 0,
    }
  );

  const exportToCSV = () => {
    const headers = [
      "Client Name",
      "GSTIN",
      "Period",
      "Date",
      "Perfect Matches",
      "Partial Matches",
      "Only in Tally",
      "Only in Govt",
      "Total Tally",
      "Total Govt",
      "Taxable Value",
      "IGST",
      "CGST",
      "SGST"
    ];

    const rows = filteredHistory.map(h => {
      const client = clients.find(c => c.id === h.client_id);
      const summary = h.reconciliation_summary;
      return [
        client?.name || "",
        client?.gstin || "",
        h.period,
        new Date(h.created_at).toLocaleDateString(),
        summary.perfectMatches || 0,
        summary.partialMatches || 0,
        summary.onlyInTally || 0,
        summary.onlyInGovt || 0,
        summary.totalTally || 0,
        summary.totalGovt || 0,
        summary.totalTaxableValue || 0,
        summary.totalIgst || 0,
        summary.totalCgst || 0,
        summary.totalSgst || 0,
      ];
    });

    const csv = [headers, ...rows].map(row => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `taxvig-report-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportToJSON = () => {
    const data = filteredHistory.map(h => {
      const client = clients.find(c => c.id === h.client_id);
      return {
        client: {
          name: client?.name,
          gstin: client?.gstin,
        },
        period: h.period,
        date: h.created_at,
        summary: h.reconciliation_summary,
      };
    });

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `taxvig-report-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground">
            Comprehensive reconciliation analytics and exports
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={exportToCSV} variant="outline" disabled={filteredHistory.length === 0}>
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button onClick={exportToJSON} variant="outline" disabled={filteredHistory.length === 0}>
            <FileJson className="h-4 w-4 mr-2" />
            Export JSON
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Client</label>
              <Select value={selectedClient} onValueChange={setSelectedClient}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Clients</SelectItem>
                  {clients.map(client => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Period</label>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Periods</SelectItem>
                  {periods.map(period => (
                    <SelectItem key={period} value={period}>
                      {period}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Aggregate Statistics */}
      {filteredHistory.length > 0 && (
        <div className="grid md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Reconciliations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{aggregateStats.totalReconciliations}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                Perfect Matches
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-500">
                {aggregateStats.totalPerfectMatches.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-orange-500" />
                Partial Matches
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-500">
                {aggregateStats.totalPartialMatches.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" />
                Discrepancies
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-500">
                {aggregateStats.totalDiscrepancies.toLocaleString()}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tax Summary */}
      {filteredHistory.length > 0 && (aggregateStats.totalTaxableValue > 0 || aggregateStats.potentialRecovery > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Financial Summary
            </CardTitle>
            <CardDescription>Aggregate values across selected reconciliations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
              {aggregateStats.totalTaxableValue > 0 && (
                <>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Taxable Value</div>
                    <div className="text-2xl font-bold">
                      ₹{aggregateStats.totalTaxableValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">IGST</div>
                    <div className="text-2xl font-bold">
                      ₹{aggregateStats.totalIgst.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">CGST</div>
                    <div className="text-2xl font-bold">
                      ₹{aggregateStats.totalCgst.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">SGST</div>
                    <div className="text-2xl font-bold">
                      ₹{aggregateStats.totalSgst.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </div>
                  </div>
                </>
              )}
              {aggregateStats.potentialRecovery > 0 && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Potential ITC Recovery</div>
                  <div className="text-2xl font-bold text-green-600">
                    ₹{aggregateStats.potentialRecovery.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reconciliation History Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Reconciliation History
          </CardTitle>
          <CardDescription>
            {filteredHistory.length} reconciliation{filteredHistory.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredHistory.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No reconciliations found</p>
              <p className="text-sm mt-2">Complete a reconciliation to generate reports</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium">Client</th>
                    <th className="text-left py-3 px-4 font-medium">Period</th>
                    <th className="text-left py-3 px-4 font-medium">Date</th>
                    <th className="text-right py-3 px-4 font-medium">Perfect</th>
                    <th className="text-right py-3 px-4 font-medium">Partial</th>
                    <th className="text-right py-3 px-4 font-medium">Discrepancies</th>
                    <th className="text-right py-3 px-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map((h) => {
                    const summary = h.reconciliation_summary as any;
                    const missingInPortal = summary.missingInPortal ?? summary.onlyInTally ?? 0;
                    const missingInBooks = summary.missingInBooks ?? summary.onlyInGovt ?? 0;
                    const discrepancies = missingInPortal + missingInBooks;
                    const totalInvoices = summary.totalInvoices ?? summary.totalTally ?? 0;
                    const matchRate = totalInvoices > 0 
                      ? ((summary.perfectMatches || 0) / totalInvoices * 100).toFixed(1)
                      : 0;

                    return (
                      <tr key={h.id} className="border-b hover:bg-muted/50">
                        <td className="py-3 px-4">
                          <div className="font-medium">{h.client_name}</div>
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="outline">{h.period}</Badge>
                        </td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">
                          {new Date(h.created_at).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </td>
                        <td className="py-3 px-4 text-right text-green-600 font-medium">
                          {summary.perfectMatches || 0}
                        </td>
                        <td className="py-3 px-4 text-right text-orange-600 font-medium">
                          {summary.partialMatches || 0}
                        </td>
                        <td className="py-3 px-4 text-right text-red-600 font-medium">
                          {discrepancies}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Badge 
                            variant={Number(matchRate) >= 90 ? "default" : Number(matchRate) >= 70 ? "secondary" : "destructive"}
                          >
                            {matchRate}% Match
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
