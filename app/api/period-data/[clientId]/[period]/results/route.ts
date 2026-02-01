import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { handleApiError } from '@/lib/api-helpers';
import { sql } from '@/lib/neon';
import { invalidateClientCache, invalidateDashboard } from '@/lib/cache';

export const maxDuration = 60;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ clientId: string; period: string }> }
) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { clientId, period } = await params;
    const body = await request.json();
    const { results_url, reconciliation_summary } = body;

    console.log('💾 Saving NEW reconciliation results (ALWAYS INSERT):', {
      clientId,
      period,
      results_url,
      hasSummary: !!reconciliation_summary,
    });

    // ALWAYS INSERT - Each reconciliation is a separate historical record
    // Multiple reconciliations for same client+period are allowed (history)
    await sql`
      INSERT INTO period_data (
        client_id,
        period,
        results_url,
        reconciliation_summary,
        reconciliation_date,
        created_at,
        updated_at
      ) VALUES (
        ${clientId},
        ${period},
        ${results_url},
        ${JSON.stringify(reconciliation_summary)},
        NOW(),
        NOW(),
        NOW()
      )
    `;
    console.log('✅ Created NEW period_data record (history entry)');

    // Invalidate caches
    invalidateClientCache(clientId);
    invalidateDashboard();
    console.log('🔄 Caches invalidated');

    return NextResponse.json({ 
      success: true,
      message: 'Results saved successfully as new history entry'
    });
  } catch (error: any) {
    console.error('❌ Error saving results:', error);
    return handleApiError(error, 'Save reconciliation results');
  }
}
