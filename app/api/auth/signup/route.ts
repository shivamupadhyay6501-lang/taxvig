import { NextResponse } from 'next/server';
import { sql } from '@/lib/neon';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { sendVerificationEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const { email, password, name } = await request.json();

    // Validation
    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      );
    }

    // Check if user exists
    const existingUsers = await sql`
      SELECT id FROM users WHERE email = ${email} LIMIT 1
    `;

    if (existingUsers.length > 0) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate verification token
    const verificationToken = randomBytes(32).toString('hex');
    const tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Create user
    const newUsers = await sql`
      INSERT INTO users (id, email, password, email_verified, created_at, updated_at)
      VALUES (
        gen_random_uuid()::text,
        ${email},
        ${hashedPassword},
        NULL,
        NOW(),
        NOW()
      )
      RETURNING id, email
    `;

    const user = newUsers[0];

    // Store name separately if needed (or add name column to users table)
    // For now, we'll use email as identifier

    // Store verification token
    await sql`
      INSERT INTO verification_token (identifier, token, expires)
      VALUES (${email}, ${verificationToken}, ${tokenExpiry})
    `;

    // Send verification email
    await sendVerificationEmail(email, verificationToken);

    return NextResponse.json({
      success: true,
      message: 'Account created! Please check your email to verify.',
      user: { id: user.id, email: user.email },
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Failed to create account' },
      { status: 500 }
    );
  }
}
