import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getClientById } from '@/lib/neon-helpers';
import { handleApiError } from '@/lib/api-helpers';
import { sql } from '@/lib/neon';
import { withCache } from '@/lib/cache';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const { id } = await params; // Await params in Next.js 15

    // Verify client belongs to user
    const client = await getClientById(id, userId);
    
    if (!client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    }

    // Get reconciliation history with caching
    const history = await withCache(
      `history:${id}`,
      async () => {
        const result = await sql`
          SELECT 
            id,
            period,
            created_at,
            reconciliation_summary
          FROM period_data
          WHERE client_id = ${id}
          ORDER BY period DESC
          LIMIT 50
        `;
        console.log(`📊 History for client ${id}:`, result.length, 'records');
        return result;
      },
      180 // 3 minutes cache
    );

    console.log(`✅ Returning ${history.length} history records`);
    return NextResponse.json({ history });
  } catch (error: any) {
    return handleApiError(error, 'Get client history');
  }
}
