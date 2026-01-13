-- Fix RLS policy for users table to allow signup
-- Run this in Supabase SQL Editor

-- Add INSERT policy for users table (allows users to create their own profile during signup)
CREATE POLICY "Users can insert own data" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);
