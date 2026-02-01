"use client";

import { useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
import { useRouter, useParams } from "next/navigation";
import { useClientDetails, useClientHistory } from "@/hooks/use-clients";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar, TrendingUp, CheckCircle2, AlertTriangle, XCircle, FileText } from "lucide-react";
import { formatFinancialYear } from "@/lib/financial-year";

export default function ClientDetailPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const clientId = params.id as string;

  // SWR hooks - instant cache!
  const { client, isLoading: clientLoading } = useClientDetails(clientId);
  const { history, isLoading: historyLoading, refresh } = useClientHistory(clientId);

  // Debug logs
  useEffect(() => {
    console.log('🔍 Client Detail Debug:', {
      clientId,
      client,
      historyCount: history?.length || 0,
      historyArray: history,
      clientLoading,
      historyLoading
    });
    
    // If history is empty but should have data, log warning
    if (!historyLoading && history?.length === 0) {
      console.warn('⚠️ History is empty! Possible issues:');
      console.warn('1. reconciliation_summary is NULL in database');
      console.warn('2. Cache is stale - try: refresh()');
      console.warn('3. RLS policy blocking data');
    }
  }, [clientId, client, history, clientLoading, historyLoading]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'medium': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'high': return 'text-red-500 bg-red-500/10 border-red-500/20';
      default: return 'text-gray-500 bg-gray-500/10 border-gray-500/20';
    }
  };

  const formatPeriod = (period: string) => {
    const date = new Date(period + '-01');
    return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  };

  if (authLoading || clientLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="p-6">
        <div className="text-center">
          <p className="text-muted-foreground">Client not found</p>
          <Button onClick={() => router.push('/clients')} className="mt-4">
            Back to Clients
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/clients')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">{client.legal_name}</h1>
          <p className="text-muted-foreground">{client.gstin}</p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => {
            console.log('🔄 Refreshing history...');
            refresh();
          }}
        >
          Refresh
        </Button>
        <Button onClick={() => router.push(`/reconcile?client=${clientId}`)}>
          <FileText className="h-4 w-4 mr-2" />
          New Reconciliation
        </Button>
      </div>

      {/* Client Info */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Financial Year</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatFinancialYear(client.financial_year)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">
              {client.status.toUpperCase()}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Reconciliations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{history.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Reconciliation History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Reconciliation History
          </CardTitle>
          <CardDescription>
            Click on any period to view detailed results
          </CardDescription>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">No reconciliations yet</p>
              <Button onClick={() => router.push(`/reconcile?client=${clientId}`)}>
                Start First Reconciliation
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((record: any) => {
                const summary = record.reconciliation_summary || {
                  perfectMatches: 0,
                  partialMatches: 0,
                  missingInPortal: 0,
                  missingInBooks: 0,
                  potentialRecovery: 0,
                  riskLevel: 'unknown'
                };

                return (
                  <div
                    key={record.id}
                    className="border rounded-lg p-4 hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() => router.push(`/reconcile/results?client=${clientId}&period=${record.period}&mode=view`)}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-semibold">{formatPeriod(record.period)}</h3>
                        <p className="text-sm text-muted-foreground">
                          {new Date(record.created_at).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                          })} at {new Date(record.created_at).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true
                          })}
                        </p>
                      </div>
                      <Badge variant="outline" className={getRiskColor(summary.riskLevel || 'low')}>
                        {(summary.riskLevel || 'UNKNOWN').toUpperCase()} RISK
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                          <span className="text-sm font-medium text-green-500">
                            {summary.perfectMatches || 0}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">Perfect</p>
                      </div>

                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                          <AlertTriangle className="h-4 w-4 text-orange-500" />
                          <span className="text-sm font-medium text-orange-500">
                            {summary.partialMatches || 0}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">Partial</p>
                      </div>

                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                          <XCircle className="h-4 w-4 text-red-500" />
                          <span className="text-sm font-medium text-red-500">
                            {summary.missingInPortal || 0}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">Missing Portal</p>
                      </div>

                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                          <XCircle className="h-4 w-4 text-red-500" />
                          <span className="text-sm font-medium text-red-500">
                            {summary.missingInBooks || 0}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">Missing Books</p>
                      </div>

                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                          <TrendingUp className="h-4 w-4 text-blue-500" />
                          <span className="text-sm font-medium text-blue-500">
                            ₹{((summary.potentialRecovery || 0) / 100000).toFixed(2)}L
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">Recovery</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
