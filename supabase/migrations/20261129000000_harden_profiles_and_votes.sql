-- Public profiles retain their display fields. Login email comes from Supabase Auth.
REVOKE SELECT, INSERT, UPDATE ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, name, bio, contacts, avatar, registered_at)
  ON public.profiles TO anon, authenticated;
GRANT SELECT (is_admin), UPDATE (name, bio, contacts, avatar)
  ON public.profiles TO authenticated;
DROP POLICY IF EXISTS profiles_insert_own ON public.profiles;

-- New claims enter the arena as pending. Only the moderation policy can
-- update the proof status. The composer creates a new claim for each revision.
DROP POLICY IF EXISTS achievements_update_own ON public.achievements;
ALTER POLICY achievements_insert_own ON public.achievements
  WITH CHECK (user_id = auth.uid() AND status = 'pending' AND rejection_reason IS NULL);

-- The vote budget is enforced by the RPC, so clients can only read this table.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.reactions FROM PUBLIC, anon, authenticated;
DROP POLICY IF EXISTS reactions_insert_own ON public.reactions;

CREATE OR REPLACE FUNCTION public.toggle_reaction(
  p_achievement_id uuid,
  p_kind text
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_now timestamptz;
  v_week_start timestamptz;
  v_existing public.reactions;
  v_new_cost integer;
  v_delta integer;
  v_result_kind text;
  v_spent integer;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'unauthorized';
  END IF;

  IF p_kind IS NULL OR p_kind NOT IN ('crown', 'clown') THEN
    RAISE EXCEPTION 'invalid reaction kind';
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('cork-voter:' || v_user_id::text, 0));

  v_now := pg_catalog.clock_timestamp();
  v_week_start := pg_catalog.date_trunc('week', v_now, 'UTC');

  SELECT * INTO v_existing
  FROM public.reactions
  WHERE achievement_id = p_achievement_id AND user_id = v_user_id;

  SELECT COALESCE(SUM(cost), 0) INTO v_spent
  FROM public.reactions
  WHERE user_id = v_user_id AND created_at >= v_week_start;

  -- Permit voters to remove an existing reaction if its claim left the arena.
  IF v_existing.kind = p_kind THEN
    DELETE FROM public.reactions WHERE id = v_existing.id;
    IF v_existing.created_at >= v_week_start THEN
      v_spent := v_spent - v_existing.cost;
    END IF;
  ELSE
    IF NOT EXISTS (
      SELECT 1 FROM public.achievements
      WHERE id = p_achievement_id
        AND user_id <> v_user_id
        AND status IN ('pending', 'verified')
    ) THEN
      RAISE EXCEPTION 'claim is unavailable for voting';
    END IF;

    v_new_cost := CASE p_kind WHEN 'crown' THEN 1 ELSE 2 END;
    v_delta := v_new_cost - CASE
      WHEN v_existing.created_at >= v_week_start THEN v_existing.cost ELSE 0
    END;
    IF v_spent + v_delta > 10 THEN
      RAISE EXCEPTION 'budget exceeded';
    END IF;

    INSERT INTO public.reactions (achievement_id, user_id, kind, cost, created_at)
    VALUES (p_achievement_id, v_user_id, p_kind, v_new_cost, v_now)
    ON CONFLICT (achievement_id, user_id) DO UPDATE
    SET kind = EXCLUDED.kind, cost = EXCLUDED.cost, created_at = EXCLUDED.created_at;
    v_result_kind := p_kind;
    v_spent := v_spent + v_delta;
  END IF;

  RETURN pg_catalog.jsonb_build_object(
    'kind', v_result_kind, 'spent', v_spent, 'remaining', GREATEST(10 - v_spent, 0)
  );
END;
$$;

-- Match the write path's UTC week and protect resolution of names in both RPCs.
ALTER FUNCTION public.get_reaction_budget() SET timezone TO 'UTC';
ALTER FUNCTION public.get_reaction_budget() SET search_path TO '';
REVOKE EXECUTE ON FUNCTION public.toggle_reaction(uuid, text), public.get_reaction_budget()
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.toggle_reaction(uuid, text), public.get_reaction_budget()
  TO authenticated;

NOTIFY pgrst, 'reload schema';
