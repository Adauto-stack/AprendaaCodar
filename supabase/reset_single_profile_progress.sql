-- Run once in the Supabase SQL Editor to reset the only existing profile.
-- This intentionally stops if there is not exactly one profile.
BEGIN;

DO $$
DECLARE
  profile_count bigint;
  target_profile_id uuid;
  deleted_count bigint;
BEGIN
  SELECT count(*)
  INTO profile_count
  FROM public.profiles;

  IF profile_count <> 1 THEN
    RAISE EXCEPTION
      'Expected exactly one profile, found %. No progress was reset.',
      profile_count;
  END IF;

  SELECT id
  INTO target_profile_id
  FROM public.profiles
  LIMIT 1;

  DELETE FROM public.lesson_completions
  WHERE user_id = target_profile_id;

  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RAISE NOTICE 'Reset progress for profile %. Removed % lesson completions.',
    target_profile_id, deleted_count;
END;
$$;

COMMIT;
