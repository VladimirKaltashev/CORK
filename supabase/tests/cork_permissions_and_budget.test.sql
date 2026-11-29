BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SET LOCAL search_path = public, extensions;
SELECT plan(19);

SELECT ok(NOT has_column_privilege('anon', 'public.profiles', 'email', 'SELECT'), 'anonymous profile reads omit login email');
SELECT ok(NOT has_column_privilege('authenticated', 'public.profiles', 'email', 'SELECT'), 'signed-in profile reads omit login email');
SELECT ok(has_column_privilege('anon', 'public.profiles', 'name', 'SELECT'), 'profile name remains public');
SELECT ok(has_column_privilege('authenticated', 'public.profiles', 'avatar', 'UPDATE'), 'profile editing retains its write access');
SELECT ok(NOT has_column_privilege('authenticated', 'public.profiles', 'is_admin', 'UPDATE'), 'role changes require server privileges');
SELECT ok(NOT has_column_privilege('authenticated', 'public.profiles', 'is_admin', 'INSERT'), 'profile creation cannot set a role');
SELECT ok(NOT has_table_privilege('authenticated', 'public.reactions', 'INSERT, UPDATE, DELETE'), 'clients cannot write votes directly');
SELECT ok(NOT has_function_privilege('anon', 'public.toggle_reaction(uuid, text)', 'EXECUTE'), 'voting requires a session');

INSERT INTO auth.users (id, email) VALUES
  ('4f181855-2eac-4122-b488-3200e448d0e1', 'cork-voter@example.test'),
  ('4f181855-2eac-4122-b488-3200e448d0e2', 'cork-author@example.test');

INSERT INTO public.achievements (id, user_id, category, title, description, year, status) VALUES
  ('a0ac405c-65cf-4223-b25b-32297f1db8a1', '4f181855-2eac-4122-b488-3200e448d0e2', 'other', 'Live claim', 'Live claim', 2026, 'pending'),
  ('a0ac405c-65cf-4223-b25b-32297f1db8a2', '4f181855-2eac-4122-b488-3200e448d0e2', 'other', 'Older voted claim', 'Older voted claim', 2026, 'verified'),
  ('a0ac405c-65cf-4223-b25b-32297f1db8a3', '4f181855-2eac-4122-b488-3200e448d0e1', 'other', 'Own claim', 'Own claim', 2026, 'pending'),
  ('a0ac405c-65cf-4223-b25b-32297f1db8a4', '4f181855-2eac-4122-b488-3200e448d0e2', 'other', 'Hidden claim', 'Hidden claim', 2026, 'rejected');

INSERT INTO public.reactions (achievement_id, user_id, kind, cost, created_at) VALUES
  ('a0ac405c-65cf-4223-b25b-32297f1db8a2', '4f181855-2eac-4122-b488-3200e448d0e1', 'crown', 1,
   date_trunc('week', now(), 'UTC') - interval '1 second');

SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" TO '4f181855-2eac-4122-b488-3200e448d0e1';
SET LOCAL timezone TO 'Pacific/Honolulu';

SELECT is((public.get_reaction_budget()->>'week_start')::timestamptz, date_trunc('week', now(), 'UTC'), 'the budget starts on Monday UTC');
SELECT is((public.get_reaction_budget()->>'remaining')::int, 10, 'last week votes do not spend this week budget');
SELECT is(public.toggle_reaction('a0ac405c-65cf-4223-b25b-32297f1db8a1', 'crown')->>'remaining', '9', 'pending claims accept a crown for one vote');
SELECT is(public.toggle_reaction('a0ac405c-65cf-4223-b25b-32297f1db8a1', 'clown')->>'remaining', '8', 'switching to a clown refunds the crown and spends two votes');
SELECT is((SELECT count(*) FROM public.reactions WHERE achievement_id = 'a0ac405c-65cf-4223-b25b-32297f1db8a1'), 1::bigint, 'only one reaction is stored');
SELECT is(public.toggle_reaction('a0ac405c-65cf-4223-b25b-32297f1db8a1', 'clown')->>'remaining', '10', 'removing a reaction refunds its cost');
SELECT is(public.toggle_reaction('a0ac405c-65cf-4223-b25b-32297f1db8a2', 'crown')->>'remaining', '10', 'removing an older reaction leaves this week budget intact');
SELECT throws_ok($$SELECT public.toggle_reaction('a0ac405c-65cf-4223-b25b-32297f1db8a3', 'crown')$$, 'P0001', 'claim is unavailable for voting', 'authors cannot vote on their claim');
SELECT throws_ok($$SELECT public.toggle_reaction('a0ac405c-65cf-4223-b25b-32297f1db8a4', 'crown')$$, 'P0001', 'claim is unavailable for voting', 'hidden claims do not accept votes');

RESET ROLE;
INSERT INTO public.achievements (id, user_id, category, title, description, year, status)
SELECT ('ac660ec6-da43-486c-add1-123ec9c04ae' || i)::uuid,
  '4f181855-2eac-4122-b488-3200e448d0e2', 'other', 'Claim ' || i, 'Claim', 2026, 'pending'
FROM generate_series(0, 4) AS i;

SET LOCAL ROLE authenticated;
SELECT lives_ok($$
  SELECT public.toggle_reaction(('ac660ec6-da43-486c-add1-123ec9c04ae' || i)::uuid, 'clown')
  FROM generate_series(0, 4) AS i
$$, 'five clown reactions cost the full weekly budget');
SELECT throws_ok($$SELECT public.toggle_reaction('a0ac405c-65cf-4223-b25b-32297f1db8a1', 'crown')$$, 'P0001', 'budget exceeded', 'additional votes are rejected once the budget is exhausted');

SELECT * FROM finish();
ROLLBACK;
