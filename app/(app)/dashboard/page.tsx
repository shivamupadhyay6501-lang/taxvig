"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/components/auth-provider";
import { useDashboard } from "@/hooks/use-clients";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Users, 
  FileText,
  ArrowRight,
  Calendar,
  IndianRupee
} from "lucide-react";

interface DashboardStats {
  totalClients: number;
  totalReconciliations: number;
  totalPotentialRecovery: number;
  perfectMatches: number;
  partialMatches: number;
  missingInPortal: number;
  missingInBooks: number;
  riskLevel: 'low' | 'medium' | 'high';
}

interface ClientSummary {
  id: string;
  legal_name: string;
  gstin: string;
  last_reconciliation: string | null;
  total_mismatches: number;
  potential_recovery: number;
}

interface RecentReconciliation {
  client_id: string;
  client_name: string;
  period: string;
  perfect_matches: number;
  partial_matches: number;
  missing_in_portal: number;
  potential_recovery: number;
  created_at: string;
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { clients, periodData, isLoading } = useDashboard(); // SWR - instant cache!

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/signin");
    }
  }, [user, authLoading, router]);

  // Memoize expensive calculations
  const { stats, topClients, recentReconciliations } = useMemo(() => {
    if (!clients || clients.length === 0 || !periodData) {
      return {
        stats: {
          totalClients: 0,
          totalReconciliations: 0,
          totalPotentialRecovery: 0,
          perfectMatches: 0,
          partialMatches: 0,
          missingInPortal: 0,
          missingInBooks: 0,
          riskLevel: 'low' as const,
        },
        topClients: [],
        recentReconciliations: [],
      };
    }

    // Calculate stats
    let totalPerfect = 0;
    let totalPartial = 0;
    let totalMissingPortal = 0;
    let totalMissingBooks = 0;
    let totalRecovery = 0;

    const clientSummaries: Record<string, ClientSummary> = {};
    const recentRecs: RecentReconciliation[] = [];

    periodData?.forEach((period: any) => {
      const summary = period.reconciliation_summary;
      if (summary) {
        totalPerfect += summary.perfectMatches || 0;
        totalPartial += summary.partialMatches || 0;
        totalMissingPortal += summary.missingInPortal || 0;
        totalMissingBooks += summary.missingInBooks || 0;
        totalRecovery += summary.potentialRecovery || 0;

        // Client summary
        const client = clients?.find((c: any) => c.id === period.client_id);
        if (client) {
          if (!clientSummaries[client.id]) {
            clientSummaries[client.id] = {
              id: client.id,
              legal_name: client.legal_name,
              gstin: client.gstin,
              last_reconciliation: period.period,
              total_mismatches: 0,
              potential_recovery: 0,
            };
          }
          clientSummaries[client.id].total_mismatches += 
            (summary.partialMatches || 0) + 
            (summary.missingInPortal || 0) + 
            (summary.missingInBooks || 0);
          clientSummaries[client.id].potential_recovery += summary.potentialRecovery || 0;

          // Recent reconciliations
          if (recentRecs.length < 5) {
            recentRecs.push({
              client_id: client.id,
              client_name: client.legal_name,
              period: period.period,
              perfect_matches: summary.perfectMatches || 0,
              partial_matches: summary.partialMatches || 0,
              missing_in_portal: summary.missingInPortal || 0,
              potential_recovery: summary.potentialRecovery || 0,
              created_at: period.created_at,
            });
          }
        }
      }
    });

    // Calculate risk level
    const totalInvoices = totalPerfect + totalPartial + totalMissingPortal + totalMissingBooks;
    const mismatchRate = totalInvoices > 0 
      ? ((totalPartial + totalMissingPortal + totalMissingBooks) / totalInvoices) * 100 
      : 0;
    
    const riskLevel: 'low' | 'medium' | 'high' = 
      mismatchRate < 5 ? 'low' : mismatchRate < 15 ? 'medium' : 'high';

    const calculatedStats = {
      totalClients: clients?.length || 0,
      totalReconciliations: periodData?.length || 0,
      totalPotentialRecovery: totalRecovery,
      perfectMatches: totalPerfect,
      partialMatches: totalPartial,
      missingInPortal: totalMissingPortal,
      missingInBooks: totalMissingBooks,
      riskLevel,
    };

    // Top clients by mismatches
    const topClientsList = Object.values(clientSummaries)
      .sort((a, b) => b.total_mismatches - a.total_mismatches)
      .slice(0, 5);

    return {
      stats: calculatedStats,
      topClients: topClientsList,
      recentReconciliations: recentRecs,
    };
  }, [clients, periodData]);

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'medium': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'high': return 'text-red-500 bg-red-500/10 border-red-500/20';
      default: return 'text-gray-500 bg-gray-500/10 border-gray-500/20';
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  // Empty state
  if (stats.totalReconciliations === 0) {
    return (
      <div className="space-y-6 p-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Your GST reconciliation overview</p>
        </div>

        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileText className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Reconciliations Yet</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-md">
              Start by adding a client and uploading your first reconciliation files
            </p>
            <div className="flex gap-3">
              <Button onClick={() => router.push('/clients')}>
                <Users className="h-4 w-4 mr-2" />
                Add Client
              </Button>
              <Button onClick={() => router.push('/reconcile')} variant="outline">
                <FileText className="h-4 w-4 mr-2" />
                Start Reconciliation
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Your GST reconciliation overview</p>
      </div>

      {/* Primary Metric - Potential Recovery */}
      <Card className={`border-2 ${getRiskColor(stats.riskLevel)}`}>
        <CardContent className="pt-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-6 w-6" />
                <h2 className="text-2xl font-bold">Potential Tax Recovery</h2>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Money you can claim back from missing invoices
              </p>
              <div className="text-5xl font-bold flex items-center gap-2">
                <IndianRupee className="h-10 w-10" />
                {stats.totalPotentialRecovery.toLocaleString('en-IN')}
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Based on {stats.missingInPortal} invoices missing in GSTR-2B
              </p>
            </div>
            <Badge variant="outline" className={getRiskColor(stats.riskLevel)}>
              {stats.riskLevel.toUpperCase()} RISK
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Perfect Matches</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.perfectMatches}</div>
            <p className="text-xs text-muted-foreground">All details match perfectly</p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Partial Matches</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.partialMatches}</div>
            <p className="text-xs text-muted-foreground">Minor discrepancies found</p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Missing in Portal</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.missingInPortal}</div>
            <p className="text-xs text-muted-foreground">Vendors haven't filed</p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Missing in Books</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.missingInBooks}</div>
            <p className="text-xs text-muted-foreground">Not in your records</p>
          </CardContent>
        </Card>
      </div>

      {/* Overview Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Active Clients
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2">{stats.totalClients}</div>
            <p className="text-sm text-muted-foreground">
              {stats.totalReconciliations} total reconciliations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2">
              {recentReconciliations.filter(r => {
                const recDate = new Date(r.created_at);
                const now = new Date();
                return recDate.getMonth() === now.getMonth();
              }).length}
            </div>
            <p className="text-sm text-muted-foreground">Reconciliations completed</p>
          </CardContent>
        </Card>
      </div>

      {/* Top Clients by Mismatches */}
      {topClients.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Clients Needing Attention</CardTitle>
            <CardDescription>Sorted by number of mismatches</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topClients.map((client) => (
                <div
                  key={client.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={() => router.push(`/reconcile/results?client=${client.id}&period=${client.last_reconciliation}`)}
                >
                  <div className="flex-1">
                    <p className="font-medium">{client.legal_name}</p>
                    <p className="text-sm text-muted-foreground">{client.gstin}</p>
                  </div>
                  <div className="text-right mr-4">
                    <p className="text-sm font-medium text-red-500">
                      {client.total_mismatches} mismatches
                    </p>
                    <p className="text-xs text-muted-foreground">
                      ₹{client.potential_recovery.toLocaleString('en-IN')} recovery
                    </p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Reconciliations */}
      {recentReconciliations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Reconciliations</CardTitle>
            <CardDescription>Latest reconciliation activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentReconciliations.map((rec, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={() => router.push(`/reconcile/results?client=${rec.client_id}&period=${rec.period}`)}
                >
                  <div className="flex-1">
                    <p className="font-medium">{rec.client_name}</p>
                    <p className="text-sm text-muted-foreground">
                      Period: {new Date(rec.period + '-01').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="flex gap-4 mr-4">
                    <div className="text-center">
                      <p className="text-sm font-medium text-green-500">{rec.perfect_matches}</p>
                      <p className="text-xs text-muted-foreground">Perfect</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-orange-500">{rec.partial_matches}</p>
                      <p className="text-xs text-muted-foreground">Partial</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-red-500">{rec.missing_in_portal}</p>
                      <p className="text-xs text-muted-foreground">Missing</p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
