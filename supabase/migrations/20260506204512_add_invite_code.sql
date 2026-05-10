-- Add invite_code column to groups table if it doesn't exist
-- This migration is now optional since invite_code is in the main schema
-- But we keep it for backward compatibility
ALTER TABLE groups ADD COLUMN IF NOT EXISTS invite_code TEXT UNIQUE;
