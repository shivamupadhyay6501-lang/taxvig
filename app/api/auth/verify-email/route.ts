import { NextResponse } from 'next/server';
import { sql } from '@/lib/neon';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        { error: 'Missing verification token' },
        { status: 400 }
      );
    }

    // Find token
    const tokens = await sql`
      SELECT * FROM verification_token 
      WHERE token = ${token}
      AND expires > NOW()
      LIMIT 1
    `;

    if (tokens.length === 0) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 400 }
      );
    }

    const verificationToken = tokens[0];

    // Update user email_verified
    await sql`
      UPDATE users 
      SET email_verified = NOW(), updated_at = NOW()
      WHERE email = ${verificationToken.identifier}
    `;

    // Delete used token
    await sql`
      DELETE FROM verification_token 
      WHERE token = ${token}
    `;

    return NextResponse.json({
      success: true,
      message: 'Email verified successfully! You can now sign in.',
    });
  } catch (error: any) {
    console.error('Verification error:', error);
    return NextResponse.json(
      { error: 'Failed to verify email' },
      { status: 500 }
    );
  }
}
