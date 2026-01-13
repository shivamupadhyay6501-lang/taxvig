"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CheckCircle2, FileText, Upload } from "lucide-react";

interface ReconciliationProgressProps {
  stage: 'uploading' | 'parsing' | 'matching' | 'saving' | 'complete';
  message?: string;
}

export function ReconciliationProgress({ 
  stage, 
  message 
}: ReconciliationProgressProps) {
  const getStageInfo = () => {
    switch (stage) {
      case 'uploading':
        return { icon: Upload, text: 'Uploading files...', color: 'text-blue-500' };
      case 'parsing':
        return { icon: FileText, text: 'Reading Excel data...', color: 'text-blue-500' };
      case 'matching':
        return { icon: Loader2, text: 'Preparing data...', color: 'text-purple-500' };
      case 'saving':
        return { icon: Upload, text: 'Uploading to R2 storage...', color: 'text-green-500' };
      case 'complete':
        return { icon: CheckCircle2, text: 'Complete!', color: 'text-green-500' };
      default:
        return { icon: Loader2, text: 'Processing...', color: 'text-blue-500' };
    }
  };

  const { icon: Icon, text, color } = getStageInfo();

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className={`h-5 w-5 ${color} ${stage !== 'complete' ? 'animate-spin' : ''}`} />
          {text}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center py-4">
          <div className="animate-pulse text-sm text-muted-foreground">
            {message || 'Please wait...'}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
