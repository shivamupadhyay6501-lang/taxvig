import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { deleteClient } from '@/lib/neon-helpers';
import { handleApiError } from '@/lib/api-helpers';
import { invalidateClientsList } from '@/lib/cache';

export async function DELETE(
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
    await deleteClient(id, userId);
    
    // Invalidate cache
    invalidateClientsList(userId);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return handleApiError(error, 'Delete client');
  }
}
