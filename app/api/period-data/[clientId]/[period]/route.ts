import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { sql } from '@/lib/neon';
import { downloadFromR2 } from '@/lib/r2-storage';
import { handleApiError } from '@/lib/api-helpers';

export const maxDuration = 60;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ clientId: string; period: string }> }
) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const { clientId, period } = await params;
    
    // Get period data with R2 URLs
    const result = await sql`
      SELECT * FROM period_data 
      WHERE client_id = ${clientId} 
      AND period = ${period}
    `;

    if (result.length === 0) {
      return NextResponse.json({ error: 'Period data not found' }, { status: 404 });
    }

    const periodData = result[0];
    
    // Fetch data from R2 if URLs exist
    if (periodData.tally_data_url) {
      const key = periodData.tally_data_url.replace('r2://taxvig/', '');
      periodData.tally_data = await downloadFromR2(key);
    }
    
    if (periodData.govt_data_2b_url) {
      const key = periodData.govt_data_2b_url.replace('r2://taxvig/', '');
      periodData.govt_data_2b = await downloadFromR2(key);
    }

    // Fetch results from R2 if URL exists
    if (periodData.results_url) {
      const key = periodData.results_url.replace('r2://taxvig/', '');
      const resultsData = await downloadFromR2(key);
      periodData.reconciliation_results = resultsData.reconciliation_results;
      periodData.reconciliation_summary = resultsData.reconciliation_summary;
    }

    return NextResponse.json({ periodData });
  } catch (error: any) {
    return handleApiError(error, 'Get period data');
  }
}
