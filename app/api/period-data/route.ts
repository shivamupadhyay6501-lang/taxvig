import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getOrCreateUser } from '@/lib/neon-helpers';
import { handleApiError } from '@/lib/api-helpers';
import { sql } from '@/lib/neon';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const email = session.user.email || '';
    await getOrCreateUser(userId, email);

    const body = await request.json();
    
    // Always INSERT - Each reconciliation is a separate historical record
    // Multiple reconciliations for same client+period are allowed
    const result = await sql`
      INSERT INTO period_data (
        client_id, 
        period, 
        tally_data_url, 
        govt_data_2b_url, 
        reconciliation_date,
        created_at, 
        updated_at
      )
      VALUES (
        ${body.client_id}, 
        ${body.period}, 
        ${body.tally_data_url}, 
        ${body.govt_data_2b_url},
        NOW(),
        NOW(), 
        NOW()
      )
      RETURNING *
    `;

    return NextResponse.json({ 
      periodData: result[0],
      message: 'Data URLs saved successfully'
    });
  } catch (error: any) {
    return handleApiError(error, 'Save period data URLs');
  }
}
