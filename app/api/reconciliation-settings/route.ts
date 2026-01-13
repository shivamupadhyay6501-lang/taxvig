import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getReconciliationSettings, upsertReconciliationSettings, getOrCreateUser } from '@/lib/neon-helpers';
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

    if (!clientId) {
      return NextResponse.json({ error: 'client_id is required' }, { status: 400 });
    }

    const settings = await getReconciliationSettings(clientId);

    if (!settings) {
      return NextResponse.json({ error: 'Settings not found' }, { status: 404 });
    }

    return NextResponse.json({ settings });
  } catch (error: any) {
    return handleApiError(error, 'Get reconciliation settings');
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
    
    // Extract only the fields we need for the database
    const settingsData = {
      client_id: body.client_id,
      amount_tolerance_type: body.amount_tolerance_type || 'strict',
      amount_tolerance_value: body.amount_tolerance_value || 0,
      date_tolerance_days: body.date_tolerance_days || 0,
      gstin_strict: body.gstin_strict !== undefined ? body.gstin_strict : true,
      ignore_below_amount: body.ignore_below_amount || 0,
      match_tax_components: body.match_tax_components !== undefined ? body.match_tax_components : false,
    };
    
    const settings = await upsertReconciliationSettings(settingsData);

    return NextResponse.json({ settings });
  } catch (error: any) {
    return handleApiError(error, 'Save reconciliation settings');
  }
}
