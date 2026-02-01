import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { sql } from '@/lib/neon';
import { downloadFromR2 } from '@/lib/r2-storage';
import { handleApiError } from '@/lib/api-helpers';

export const maxDuration = 30; // Reduce from 60 to 30 seconds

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
    
    console.log(`📊 Fetching period data: ${clientId}/${period}`);
    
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
    console.log(`✅ Found period data:`, {
      hasTallyUrl: !!periodData.tally_data_url,
      hasGovtUrl: !!periodData.govt_data_2b_url,
      hasResultsUrl: !!periodData.results_url,
      hasSummary: !!periodData.reconciliation_summary,
    });
    
    // Fetch data from R2 if URLs exist (with timeout and fallback)
    // Only fetch if data is not already in database or is empty
    if (periodData.tally_data_url && (!periodData.tally_data || periodData.tally_data.length === 0)) {
      const key = periodData.tally_data_url.replace('r2://taxvig/', '');
      const data = await Promise.race([
        downloadFromR2(key),
        new Promise((_, reject) => setTimeout(() => reject(new Error('R2 timeout')), 8000))
      ]).catch(err => {
        console.warn(`⚠️ Failed to load tally data from R2: ${err.message}`);
        return null;
      });
      if (data) periodData.tally_data = data;
    }
    
    if (periodData.govt_data_2b_url && (!periodData.govt_data_2b || periodData.govt_data_2b.length === 0)) {
      const key = periodData.govt_data_2b_url.replace('r2://taxvig/', '');
      const data = await Promise.race([
        downloadFromR2(key),
        new Promise((_, reject) => setTimeout(() => reject(new Error('R2 timeout')), 8000))
      ]).catch(err => {
        console.warn(`⚠️ Failed to load govt data from R2: ${err.message}`);
        return null;
      });
      if (data) periodData.govt_data_2b = data;
    }

    // Fetch results from R2 if URL exists (with timeout and fallback)
    if (periodData.results_url) {
      const key = periodData.results_url.replace('r2://taxvig/', '');
      const resultsData = await Promise.race([
        downloadFromR2(key),
        new Promise((_, reject) => setTimeout(() => reject(new Error('R2 timeout')), 8000))
      ]).catch(err => {
        console.warn(`⚠️ Failed to load results from R2: ${err.message}`);
        return null;
      });
      
      if (resultsData) {
        periodData.reconciliation_results = resultsData.reconciliation_results;
        periodData.reconciliation_summary = resultsData.reconciliation_summary;
      }
    }

    console.log(`✅ Returning period data with:`, {
      hasTallyData: !!periodData.tally_data,
      hasGovtData: !!periodData.govt_data_2b,
      hasResults: !!periodData.reconciliation_results,
      hasSummary: !!periodData.reconciliation_summary,
    });

    return NextResponse.json({ periodData });
  } catch (error: any) {
    return handleApiError(error, 'Get period data');
  }
}
