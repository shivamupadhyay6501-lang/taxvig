import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { sql } from '@/lib/neon';

/**
 * One-time migration endpoint to add results_url column
 * Visit: http://localhost:3000/api/migrate-results-url
 */
export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    // Add results_url column
    await sql`
      ALTER TABLE period_data 
      ADD COLUMN IF NOT EXISTS results_url TEXT
    `;

    return NextResponse.json({ 
      success: true,
      message: 'results_url column added successfully!' 
    });
  } catch (error: any) {
    // If column already exists, that's fine
    if (error.message?.includes('already exists')) {
      return NextResponse.json({ 
        success: true,
        message: 'Column already exists - no action needed' 
      });
    }
    
    return NextResponse.json({ 
      error: error.message 
    }, { status: 500 });
  }
}
