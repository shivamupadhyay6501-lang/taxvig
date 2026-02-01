import { NextResponse } from 'next/server';
import { cache } from '@/lib/cache';

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');

    if (!key) {
      return NextResponse.json({ error: 'Cache key required' }, { status: 400 });
    }

    cache.invalidate(key);
    console.log(`🗑️ Cache invalidated: ${key}`);

    return NextResponse.json({ success: true, message: `Cache invalidated: ${key}` });
  } catch (error: any) {
    console.error('Cache invalidation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
