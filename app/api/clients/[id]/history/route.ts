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
    const { id } = await params;

    // Get pagination params
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    // Verify client belongs to user
    const client = await getClientById(id, userId);
    
    if (!client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    }

    // Get reconciliation history with pagination
    const cacheKey = `history:${id}:page${page}:limit${limit}`;
    
    // Check if we should bypass cache (for fresh data after save)
    const bypassCache = searchParams.get('fresh') === 'true';
    
    const { history, total } = bypassCache ? await (async () => {
      // Bypass cache - fetch fresh data
      const countResult = await sql`
        SELECT COUNT(*) as total
        FROM period_data
        WHERE client_id = ${id}
        AND reconciliation_summary IS NOT NULL
      `;
      const total = parseInt(countResult[0]?.total || '0');

      const result = await sql`
        SELECT 
          id,
          period,
          created_at,
          reconciliation_summary,
          results_url
        FROM period_data
        WHERE client_id = ${id}
        AND reconciliation_summary IS NOT NULL
        ORDER BY period DESC, created_at DESC
        LIMIT ${limit}
        OFFSET ${offset}
      `;
      
      console.log(`📊 History page ${page} for client ${id} (FRESH):`, result.length, 'of', total, 'records');
      
      return { history: result, total };
    })() : await withCache(
      cacheKey,
      async () => {
        // Get total count
        const countResult = await sql`
          SELECT COUNT(*) as total
          FROM period_data
          WHERE client_id = ${id}
          AND reconciliation_summary IS NOT NULL
        `;
        const total = parseInt(countResult[0]?.total || '0');

        // Get paginated history
        const result = await sql`
          SELECT 
            id,
            period,
            created_at,
            reconciliation_summary,
            results_url
          FROM period_data
          WHERE client_id = ${id}
          AND reconciliation_summary IS NOT NULL
          ORDER BY period DESC, created_at DESC
          LIMIT ${limit}
          OFFSET ${offset}
        `;
        
        console.log(`📊 History page ${page} for client ${id}:`, result.length, 'of', total, 'records');
        
        return { history: result, total };
      },
      5 // Reduced to 5 seconds cache
    );

    const hasMore = offset + history.length < total;

    return NextResponse.json({ 
      history,
      pagination: {
        page,
        limit,
        total,
        hasMore,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    return handleApiError(error, 'Get client history');
  }
}
