"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
import { useClients } from "@/hooks/use-clients";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { getCurrentFinancialYear, getRecentFinancialYears, formatFinancialYear } from "@/lib/financial-year";

export default function ClientsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { clients, isLoading, refresh } = useClients(); // SWR hook - instant cache!
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    gstin: "",
    legalName: "",
    financialYear: getCurrentFinancialYear(),
  });
  const availableFYs = getRecentFinancialYears(5);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gstin: formData.gstin,
          legal_name: formData.legalName,
          financial_year: formData.financialYear,
        }),
      });

      if (!response.ok) throw new Error('Failed to create client');

      setIsDialogOpen(false);
      setFormData({ gstin: "", legalName: "", financialYear: getCurrentFinancialYear() });
      refresh(); // Instant refresh with SWR
    } catch (error: any) {
      alert("Error adding client: " + error.message);
    }
  };

  const handleDelete = async (id: string) => {
    console.log('🗑️ Delete clicked for client:', id);
    
    if (!confirm("Are you sure you want to delete this client?")) {
      console.log('❌ Delete cancelled by user');
      return;
    }

    console.log('✅ Delete confirmed, calling API...');
    
    try {
      const response = await fetch(`/api/clients/${id}`, {
        method: 'DELETE',
      });
      
      console.log('📡 API response:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ API error:', errorData);
        throw new Error(errorData.error || 'Failed to delete client');
      }
      
      const result = await response.json();
      console.log('✅ Delete successful:', result);
      
      // Force immediate revalidation
      await refresh(undefined, { revalidate: true });
      console.log('🔄 Client list refreshed');
    } catch (error: any) {
      console.error('❌ Delete error:', error);
      alert("Error deleting client: " + error.message);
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
          <h1 className="text-3xl font-bold tracking-tight">Clients</h1>
          <p className="text-muted-foreground">Manage your client portfolio</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Client
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Client</DialogTitle>
              <DialogDescription>
                Enter client details to start reconciliation
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">GSTIN</label>
                <Input
                  placeholder="27AABCU9603R1ZM"
                  value={formData.gstin}
                  onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
                  required
                  maxLength={15}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Legal Name</label>
                <Input
                  placeholder="ABC Private Limited"
                  value={formData.legalName}
                  onChange={(e) => setFormData({ ...formData, legalName: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Financial Year</label>
                <select
                  className="w-full p-2 rounded-md border bg-card text-foreground"
                  value={formData.financialYear}
                  onChange={(e) => setFormData({ ...formData, financialYear: e.target.value })}
                  required
                >
                  {availableFYs.map(fy => (
                    <option key={fy} value={fy}>{formatFinancialYear(fy)}</option>
                  ))}
                </select>
              </div>
              <Button type="submit" className="w-full">
                Add Client
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : clients.length === 0 ? (
        <div className="rounded-lg border bg-card p-12 text-center">
          <h3 className="text-lg font-semibold mb-2">No clients yet</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Add your first client to start GST reconciliation
          </p>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Client
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {clients.map((client: any) => (
            <div 
              key={client.id} 
              className="rounded-lg border bg-card p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => router.push(`/clients/${client.id}`)}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-lg">{client.legal_name}</h3>
                  <p className="text-sm text-muted-foreground">{client.gstin}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(client.id);
                  }}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">FY:</span>
                  <span className="font-medium">{formatFinancialYear(client.financial_year)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <span className="font-medium capitalize">{client.status}</span>
                </div>
              </div>
              <Button
                className="w-full mt-4"
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/reconcile?client=${client.id}`);
                }}
              >
                Start Reconciliation
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
