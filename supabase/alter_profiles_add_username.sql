-- Run this once in the Supabase SQL Editor after reviewing existing profile data.
-- Existing accounts keep username = NULL and can continue signing in by email.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS username text;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_username_format
  CHECK (
    username IS NULL
    OR username ~ '^[a-z0-9_]{3,24}$'
  );

CREATE UNIQUE INDEX IF NOT EXISTS profiles_username_lower_key
  ON public.profiles (lower(username))
  WHERE username IS NOT NULL;

CREATE OR REPLACE FUNCTION public.create_learner_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requested_username text;
BEGIN
  requested_username :=
    lower(nullif(trim(NEW.raw_user_meta_data ->> 'username'), ''));

  IF requested_username IS NOT NULL
     AND requested_username !~ '^[a-z0-9_]{3,24}$' THEN
    RAISE EXCEPTION 'Nome de usuário inválido.';
  END IF;

  INSERT INTO public.profiles (id, display_name, username)
  VALUES (
    NEW.id,
    left(
      coalesce(
        nullif(trim(NEW.raw_user_meta_data ->> 'display_name'), ''),
        nullif(trim(NEW.raw_user_meta_data ->> 'name'), ''),
        'Aventureiro'
      ),
      60
    ),
    requested_username
  );

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.create_learner_profile()
  FROM PUBLIC, anon, authenticated;
