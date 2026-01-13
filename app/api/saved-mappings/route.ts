import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getSavedMapping, upsertSavedMapping, getOrCreateUser } from '@/lib/neon-helpers';
import { sql } from '@/lib/neon';
import { handleApiError } from '@/lib/api-helpers';

export async function GET(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get('client_id');
    const fileType = searchParams.get('file_type');

    if (!clientId || !fileType) {
      return NextResponse.json({ error: 'client_id and file_type are required' }, { status: 400 });
    }

    const savedMapping = await getSavedMapping(clientId, fileType);

    if (!savedMapping) {
      return NextResponse.json({ error: 'Mapping not found' }, { status: 404 });
    }

    return NextResponse.json({ mapping: savedMapping.mapping_json });
  } catch (error: any) {
    return handleApiError(error, 'Get saved mapping');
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
    const savedMapping = await upsertSavedMapping({
      user_id: userId,
      client_id: body.client_id,
      file_type: body.file_type,
      mapping: body.mapping,
    });

    return NextResponse.json({ savedMapping });
  } catch (error: any) {
    return handleApiError(error, 'Save mapping');
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get('client_id');
    const fileType = searchParams.get('file_type');

    if (!clientId || !fileType) {
      return NextResponse.json({ error: 'client_id and file_type are required' }, { status: 400 });
    }

    await sql`
      DELETE FROM saved_mappings 
      WHERE client_id = ${clientId} 
      AND file_type = ${fileType}
    `;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return handleApiError(error, 'Delete saved mapping');
  }
}
