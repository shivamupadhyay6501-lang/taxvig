import { NextResponse } from 'next/server';

export function handleApiError(error: any, context: string) {
  console.error(`[${context}] Error:`, error);
  
  const message = error?.message || 'Unknown error';
  const status = error?.status || 500;
  
  return NextResponse.json(
    { error: message, context },
    { status }
  );
}
