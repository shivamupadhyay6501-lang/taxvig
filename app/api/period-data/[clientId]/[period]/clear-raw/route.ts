import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { sql } from '@/lib/neon';
import { handleApiError } from '@/lib/api-helpers';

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
    const { clientId, period } = await params;

    // Clear raw data but keep results and summary
    const result = await sql`
      UPDATE period_data 
      SET 
        tally_data = NULL,
        govt_data_2b = NULL,
        updated_at = NOW()
      WHERE client_id = ${clientId}
      AND period = ${period}
      RETURNING *
    `;

    return NextResponse.json({ success: true, periodData: result[0] });
  } catch (error: any) {
    return handleApiError(error, 'Clear raw data');
  }
}
