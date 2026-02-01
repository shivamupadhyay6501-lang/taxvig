import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getClients, createClient, getOrCreateUser } from '@/lib/neon-helpers';
import { handleApiError } from '@/lib/api-helpers';

// NO CACHE - always fetch fresh data
const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  'Pragma': 'no-cache',
  'Expires': '0',
};

export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const clients = await getClients(userId);
    
    return NextResponse.json(
      { clients },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error: any) {
    return handleApiError(error, 'Get clients');
  }
}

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
    const client = await createClient({
      user_id: userId,
      gstin: body.gstin,
      legal_name: body.legal_name,
      financial_year: body.financial_year,
      status: 'active'
    });

    return NextResponse.json({ client });
  } catch (error: any) {
    return handleApiError(error, 'Create client');
  }
}
