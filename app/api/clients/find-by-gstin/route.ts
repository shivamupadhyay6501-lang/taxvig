import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { sql } from '@/lib/neon';

export async function GET(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const gstin = searchParams.get('gstin');

    if (!gstin) {
      return NextResponse.json({ error: 'GSTIN is required' }, { status: 400 });
    }

    const result = await sql`
      SELECT id, legal_name, gstin 
      FROM clients 
      WHERE user_id = ${userId} 
      AND gstin = ${gstin.toUpperCase()}
      AND status = 'active'
      LIMIT 1
    `;

    if (result.length === 0) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    }

    return NextResponse.json({ client: result[0] });
  } catch (error: any) {
    console.error('Find client by GSTIN error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
