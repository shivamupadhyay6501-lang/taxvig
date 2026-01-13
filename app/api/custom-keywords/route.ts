import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getCustomKeywords, createCustomKeyword, getOrCreateUser } from '@/lib/neon-helpers';
import { handleApiError } from '@/lib/api-helpers';

export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const keywords = await getCustomKeywords(userId);
    return NextResponse.json({ keywords });
  } catch (error: any) {
    return handleApiError(error, 'Get custom keywords');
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
    const keyword = await createCustomKeyword(userId, body.keyword, body.mapped_to);

    return NextResponse.json({ keyword });
  } catch (error: any) {
    return handleApiError(error, 'Create custom keyword');
  }
}
