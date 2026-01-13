"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
import { useDashboard } from "@/hooks/use-clients";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  CheckSquare, 
  Download,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  FileJson,
  ArrowRight,
  Zap
} from "lucide-react";
import { getIMSRecommendation, calculateIMSSummary, generateGSTNBulkJSON } from "@/lib/ims-actions";

export default function IMSPage() {
  const { user, loading: authLoading } = useAuth();
  const { clients, periodData, isLoading } = useDashboard();
  const router = useRouter();
  
  const [stats, setStats] = useState({
    totalAccept: 0,
    totalReject: 0,
    totalPending: 0,
    totalNotIn2B: 0,
    itcAccept: 0,
    itcReject: 0,
    itcPending: 0,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  // Calculate IMS stats from reconciliation data
  useEffect(() => {
    if (periodData && periodData.length > 0) {
      let accept = 0, reject = 0, pending = 0, notIn2B = 0;
      let itcAccept = 0, itcReject = 0, itcPending = 0;

      periodData.forEach((period: any) => {
        const summary = period.reconciliation_summary;
        if (summary) {
          // Perfect matches → Accept
          accept += summary.perfectMatches || 0;
          itcAccept += (summary.perfectMatches || 0) * 10000; // Rough estimate
          
          // Partial matches → Pending
          pending += summary.partialMatches || 0;
          itcPending += (summary.partialMatches || 0) * 10000;
          
          // Missing in books → Reject
          reject += summary.missingInBooks || 0;
          itcReject += (summary.missingInBooks || 0) * 10000;
          
          // Missing in portal → Not in 2B
          notIn2B += summary.missingInPortal || 0;
        }
      });

      setStats({
        totalAccept: accept,
        totalReject: reject,
        totalPending: pending,
        totalNotIn2B: notIn2B,
        itcAccept,
        itcReject,
        itcPending,
      });
    }
  }, [periodData]);

  const handleDownloadJSON = (clientId: string, period: string) => {
    // This will be implemented when user clicks on specific reconciliation
    router.push(`/reconcile/results?client=${clientId}&period=${period}`);
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">IMS Actions</h1>
        <p className="text-muted-foreground">
          Invoice Management System - Smart recommendations for GST Portal
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-green-500/20 bg-green-500/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Ready to Accept</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{stats.totalAccept}</div>
            <p className="text-xs text-muted-foreground">
              ₹{(stats.itcAccept / 100000).toFixed(2)}L ITC
            </p>
          </CardContent>
        </Card>

        <Card className="border-orange-500/20 bg-orange-500/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">{stats.totalPending}</div>
            <p className="text-xs text-muted-foreground">
              ₹{(stats.itcPending / 100000).toFixed(2)}L ITC
            </p>
          </CardContent>
        </Card>

        <Card className="border-red-500/20 bg-red-500/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">To Reject</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">{stats.totalReject}</div>
            <p className="text-xs text-muted-foreground">
              ₹{(stats.itcReject / 100000).toFixed(2)}L risk
            </p>
          </CardContent>
        </Card>

        <Card className="border-gray-500/20 bg-gray-500/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Not in 2B</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">{stats.totalNotIn2B}</div>
            <p className="text-xs text-muted-foreground">Vendor pending</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Reconciliations with IMS Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Recent Reconciliations
          </CardTitle>
          <CardDescription>
            Click to view details and download IMS JSON
          </CardDescription>
        </CardHeader>
        <CardContent>
          {periodData && periodData.length > 0 ? (
            <div className="space-y-3">
              {periodData.slice(0, 10).map((period: any) => {
                const client = clients?.find((c: any) => c.id === period.client_id);
                const summary = period.reconciliation_summary;
                
                if (!client || !summary) return null;

                return (
                  <div
                    key={period.id}
                    className="border rounded-lg p-4 hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() => handleDownloadJSON(period.client_id, period.period)}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-semibold">{client.legal_name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {new Date(period.period + '-01').toLocaleDateString('en-IN', { 
                            month: 'long', 
                            year: 'numeric' 
                          })}
                        </p>
                      </div>
                      <Button size="sm" variant="outline">
                        <FileJson className="h-4 w-4 mr-2" />
                        View IMS
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                          <span className="text-sm font-medium text-green-500">
                            {summary.perfectMatches || 0}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">Accept</p>
                      </div>

                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                          <Clock className="h-4 w-4 text-orange-500" />
                          <span className="text-sm font-medium text-orange-500">
                            {summary.partialMatches || 0}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">Pending</p>
                      </div>

                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                          <XCircle className="h-4 w-4 text-red-500" />
                          <span className="text-sm font-medium text-red-500">
                            {summary.missingInBooks || 0}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">Reject</p>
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
          ) : (
            <div className="text-center py-12">
              <CheckSquare className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Reconciliations Yet</h3>
              <p className="text-muted-foreground mb-6">
                Complete a reconciliation to see IMS recommendations
              </p>
              <Button onClick={() => router.push('/reconcile')}>
                Start Reconciliation
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* How It Works */}
      <Card>
        <CardHeader>
          <CardTitle>Smart IMS Recommendations</CardTitle>
          <CardDescription>
            Automated Accept, Reject, or Pending based on reconciliation results
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              </div>
              <h4 className="font-semibold">Accept (ATR)</h4>
              <p className="text-sm text-muted-foreground">
                Perfect matches and minor differences. Safe to claim ITC.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10">
                <Clock className="h-5 w-5 text-orange-500" />
              </div>
              <h4 className="font-semibold">Pending (PND)</h4>
              <p className="text-sm text-muted-foreground">
                Medium discrepancies. Hold for verification.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10">
                <XCircle className="h-5 w-5 text-red-500" />
              </div>
              <h4 className="font-semibold">Reject (REJ)</h4>
              <p className="text-sm text-muted-foreground">
                Large mismatches. Risk of wrong ITC.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
