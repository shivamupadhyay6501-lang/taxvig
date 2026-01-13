"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sparkles, UserPlus, CheckCircle2, AlertCircle } from "lucide-react";
import { DetectedClient } from "@/lib/gstin-detector";

interface ClientAutoDetectorProps {
  detectedClient: DetectedClient | null;
  onClientConfirmed: (clientId: string) => void;
  onCreateNewClient: (gstin: string, legalName: string) => Promise<string | null>;
}

export function ClientAutoDetector({
  detectedClient,
  onClientConfirmed,
  onCreateNewClient,
}: ClientAutoDetectorProps) {
  const [newClientName, setNewClientName] = useState('');
  const [creating, setCreating] = useState(false);

  if (!detectedClient) {
    return (
      <Card className="border-yellow-500/20 bg-yellow-500/10">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-foreground">No GSTIN detected in file</p>
              <p className="text-muted-foreground">
                Please ensure your Excel file has a GSTIN column with valid data.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Existing client detected
  if (!detectedClient.isNew && detectedClient.existingClient) {
    return (
      <Card className="border-green-500/20 bg-green-500/10">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-green-500" />
            <CardTitle>Client Auto-Detected!</CardTitle>
          </div>
          <CardDescription>
            We found this client in your database based on GSTIN
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 bg-card rounded-lg border">
              <div>
                <p className="font-medium">{detectedClient.existingClient.legal_name}</p>
                <p className="text-sm text-muted-foreground">{detectedClient.gstin}</p>
              </div>
              <Badge variant="default" className="bg-green-600 hover:bg-green-700">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Matched
              </Badge>
            </div>
          </div>
          
          <Button
            onClick={() => onClientConfirmed(detectedClient.existingClient!.id)}
            className="w-full bg-green-600 hover:bg-green-700"
            size="lg"
          >
            Continue with {detectedClient.existingClient.legal_name}
          </Button>
        </CardContent>
      </Card>
    );
  }

  // New client detected
  return (
    <Card className="border-blue-500/20 bg-blue-500/10">
      <CardHeader>
        <div className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-blue-500" />
          <CardTitle>New Client Detected</CardTitle>
        </div>
        <CardDescription>
          This GSTIN is not in your database yet. Let's add it!
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-3 bg-card rounded-lg border">
          <p className="text-sm text-muted-foreground">GSTIN Found:</p>
          <p className="font-mono font-medium text-lg">{detectedClient.gstin}</p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Client Legal Name</label>
          <Input
            placeholder="Enter client's legal name"
            value={newClientName}
            onChange={(e) => setNewClientName(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            This will be saved for future uploads
          </p>
        </div>

        <Button
          onClick={async () => {
            if (!newClientName.trim()) return;
            setCreating(true);
            const clientId = await onCreateNewClient(detectedClient.gstin, newClientName);
            if (clientId) {
              onClientConfirmed(clientId);
            }
            setCreating(false);
          }}
          disabled={!newClientName.trim() || creating}
          className="w-full bg-blue-600 hover:bg-blue-700"
          size="lg"
        >
          {creating ? 'Creating Client...' : 'Create Client & Continue'}
        </Button>
      </CardContent>
    </Card>
  );
}
