'use client';

import { ReconciliationProgress } from '@/lib/reconciliation-engine-v2';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, CheckCircle2, Database, Zap, Search, FileCheck } from 'lucide-react';

interface ReconciliationProgressV2Props {
  progress: ReconciliationProgress;
  showDetails?: boolean;
  chunkInfo?: {
    current: number;
    total: number;
  } | null;
}

const phaseIcons = {
  indexing: Database,
  pass1: Zap,
  pass2: Search,
  finalizing: FileCheck,
};

const phaseLabels = {
  indexing: 'Building Index',
  pass1: 'Lightning Match',
  pass2: 'Fuzzy Match',
  finalizing: 'Finalizing',
};

const phaseDescriptions = {
  indexing: 'Creating high-performance hash map from GSTR-2B data',
  pass1: 'Exact matching using normalized invoice numbers',
  pass2: 'Smart fuzzy matching with blocking optimization',
  finalizing: 'Categorizing results and calculating summary',
};

export function ReconciliationProgressV2({ 
  progress, 
  showDetails = true,
  chunkInfo = null
}: ReconciliationProgressV2Props) {
  // Extract base phase from chunk-prefixed phase string
  const basePhase = progress.phase.includes(' - ') 
    ? progress.phase.split(' - ')[1] as keyof typeof phaseIcons
    : progress.phase as keyof typeof phaseIcons;
  
  const Icon = phaseIcons[basePhase] || Loader2; // Fallback to Loader2
  const isComplete = progress.percentage >= 100 && basePhase === 'finalizing';

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-3">
          {isComplete ? (
            <CheckCircle2 className="h-6 w-6 text-green-500" />
          ) : (
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
          )}
          <div className="flex-1">
            <CardTitle className="text-lg">
              {isComplete ? 'Reconciliation Complete' : 'Processing Reconciliation'}
            </CardTitle>
            <CardDescription>
              {chunkInfo && chunkInfo.total > 1 
                ? `Processing chunk ${chunkInfo.current} of ${chunkInfo.total} (1K invoices per chunk)`
                : progress.message
              }
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Chunk Progress (if chunked) */}
        {chunkInfo && chunkInfo.total > 1 && (
          <div className="space-y-2 pb-2 border-b">
            <div className="flex justify-between text-sm">
              <span className="font-medium">Batch Progress</span>
              <span className="text-muted-foreground">
                {chunkInfo.current} / {chunkInfo.total} batches
              </span>
            </div>
            <Progress 
              value={(chunkInfo.current / chunkInfo.total) * 100} 
              className="h-3 bg-blue-100" 
            />
            <div className="text-xs text-muted-foreground">
              ✨ Results appear as each batch completes
            </div>
          </div>
        )}

        {/* Overall Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-medium">Current Batch</span>
            <span className="text-muted-foreground">
              {progress.percentage.toFixed(1)}%
            </span>
          </div>
          <Progress value={progress.percentage} className="h-2" />
        </div>

        {/* Phase Details */}
        {showDetails && !isComplete && (
          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
              <Icon className="h-5 w-5 text-blue-500 mt-0.5" />
              <div className="flex-1 space-y-1">
                <div className="font-medium text-sm">
                  {phaseLabels[basePhase] || 'Processing'}
                </div>
                <div className="text-xs text-muted-foreground">
                  {phaseDescriptions[basePhase] || progress.message}
                </div>
                {progress.current > 0 && progress.total > 0 && (
                  <div className="text-xs font-mono text-muted-foreground pt-1">
                    {progress.current.toLocaleString()} / {progress.total.toLocaleString()} rows
                  </div>
                )}
              </div>
            </div>

            {/* Phase Timeline */}
            <div className="flex items-center gap-2 text-xs">
              {(['indexing', 'pass1', 'pass2', 'finalizing'] as const).map((phase, idx) => {
                const isActive = basePhase === phase;
                const isPast = ['indexing', 'pass1', 'pass2', 'finalizing'].indexOf(basePhase) > idx;
                
                return (
                  <div key={phase} className="flex items-center gap-2 flex-1">
                    <div
                      className={`h-2 flex-1 rounded-full transition-colors ${
                        isPast
                          ? 'bg-green-500'
                          : isActive
                          ? 'bg-blue-500'
                          : 'bg-muted'
                      }`}
                    />
                    {idx < 3 && (
                      <div className="w-1 h-1 rounded-full bg-muted" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Performance Tip */}
        {!isComplete && (
          <div className="text-xs text-muted-foreground pt-2 border-t">
            💡 Tip: This high-performance engine can process 100,000+ invoices in under 5 seconds
          </div>
        )}
      </CardContent>
    </Card>
  );
}
