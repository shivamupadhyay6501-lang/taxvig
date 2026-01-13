import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getClients, getAllPeriodData, getOrCreateUser } from '@/lib/neon-helpers';
import { handleApiError } from '@/lib/api-helpers';

// Cache control headers for browser caching
const CACHE_HEADERS = {
  'Cache-Control': 'private, max-age=180, stale-while-revalidate=60',
};

export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const email = session.user.email || '';

    // Ensure user exists in database (with timeout handling)
    try {
      await getOrCreateUser(userId, email);
    } catch (userError: any) {
      console.warn('User creation failed, continuing:', userError.message);
    }

    // Load clients with retry
    const clients = await getClients(userId);

    if (!clients || clients.length === 0) {
      return NextResponse.json({ 
        clients: [], 
        periodData: [],
      }, { headers: CACHE_HEADERS });
    }

    // Load period data with retry
    const clientIds = clients.map((c: any) => c.id);
    const periodData = await getAllPeriodData(clientIds);

    return NextResponse.json(
      { clients, periodData },
      { headers: CACHE_HEADERS }
    );
  } catch (error: any) {
    return handleApiError(error, 'Dashboard API');
  }
}
