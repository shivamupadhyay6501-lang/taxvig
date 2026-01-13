import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { deleteCustomKeyword } from '@/lib/neon-helpers';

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
    const { id } = await params;
    await deleteCustomKeyword(id, userId);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete custom keyword error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
