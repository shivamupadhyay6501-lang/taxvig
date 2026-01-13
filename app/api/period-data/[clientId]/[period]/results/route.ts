import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { sql } from '@/lib/neon';
import { handleApiError } from '@/lib/api-helpers';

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

    const userId = session.user.id;
    const body = await request.json();
    const { clientId, period } = await params;

    // Update the LATEST reconciliation for this client+period
    const result = await sql`
      UPDATE period_data 
      SET 
        results_url = ${body.results_url},
        reconciliation_summary = ${body.reconciliation_summary ? JSON.stringify(body.reconciliation_summary) : null},
        updated_at = NOW()
      WHERE client_id = ${clientId}
      AND period = ${period}
      AND id = (
        SELECT id FROM period_data 
        WHERE client_id = ${clientId} 
        AND period = ${period}
        ORDER BY created_at DESC 
        LIMIT 1
      )
      RETURNING *
    `;

    return NextResponse.json({ periodData: result[0] });
  } catch (error: any) {
    return handleApiError(error, 'Update period data results');
  }
}
