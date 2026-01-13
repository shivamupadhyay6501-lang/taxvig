-- Delete test user to try again
-- Run in Neon SQL Editor

DELETE FROM users WHERE email = 'your-test-email@example.com';

-- Also clean verification tokens
DELETE FROM verification_token WHERE identifier = 'your-test-email@example.com';
