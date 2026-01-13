import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getClientById } from '@/lib/neon-helpers';
import { handleApiError } from '@/lib/api-helpers';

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
    const client = await getClientById(id, userId);
    
    if (!client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    }

    return NextResponse.json({ client });
  } catch (error: any) {
    return handleApiError(error, 'Get client details');
  }
}
