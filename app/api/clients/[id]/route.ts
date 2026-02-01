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
    console.log('🗑️ DELETE API called');
    
    const session = await auth();
    console.log('👤 Session:', session?.user?.id ? 'Found' : 'Not found');
    
    if (!session?.user?.id) {
      console.log('❌ Unauthorized - no session');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const { id } = await params; // Await params in Next.js 15
    
    console.log('🗑️ Deleting client:', id, 'for user:', userId);
    
    await deleteClient(id, userId);
    console.log('✅ Client deleted from database');
    
    // Invalidate cache
    invalidateClientsList(userId);
    console.log('🔄 Cache invalidated');

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('❌ DELETE error:', error);
    return handleApiError(error, 'Delete client');
  }
}
