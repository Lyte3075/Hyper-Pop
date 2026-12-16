CREATE OR REPLACE FUNCTION public.hyperpop_submit_score(
  p_token uuid,
  p_game text,
  p_score double precision
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_account uuid;
  v_username text;
BEGIN
  SELECT sessions.account_id, accounts.username
  INTO v_account, v_username
  FROM public.hyperpop_sessions AS sessions
  JOIN public.hyperpop_accounts AS accounts
    ON accounts.id = sessions.account_id
  WHERE sessions.token = p_token
    AND sessions.expires_at > now();

  IF v_account IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Please log in first.');
  END IF;

  IF p_game NOT IN ('reaction','clicker','aim','number','frameshot','tictactoe','snake')
     OR p_score IS NULL OR p_score < 0 OR p_score = 'NaN'::double precision THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Invalid score.');
  END IF;

  INSERT INTO public.hyperpop_scores(account_id, username, game, score)
  VALUES (v_account, v_username, p_game, p_score);

  RETURN jsonb_build_object('ok', true);
END;
$function$;

CREATE OR REPLACE FUNCTION public.hyperpop_leaderboard(
  p_game text,
  p_limit integer DEFAULT 10
)
RETURNS TABLE(
  rank bigint,
  username text,
  score double precision,
  created_at timestamp with time zone
)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO ''
AS $function$
  WITH best AS (
    SELECT a.username, s.score, s.created_at,
      row_number() OVER (
        PARTITION BY s.account_id
        ORDER BY
          CASE WHEN p_game IN ('reaction','aim','number') THEN s.score END ASC,
          CASE WHEN p_game NOT IN ('reaction','aim','number') THEN s.score END DESC,
          s.created_at ASC
      ) AS rn
    FROM public.hyperpop_scores AS s
    JOIN public.hyperpop_accounts AS a ON a.id = s.account_id
    WHERE s.game = p_game
      -- 1e300 was the old invalid-score fallback. Keep those legacy rows hidden,
      -- while allowing genuine larger totals and positive Infinity.
      AND (s.score <> 1e300 OR s.score = 'Infinity'::double precision)
      AND p_game IN ('reaction','clicker','aim','number','frameshot','tictactoe','snake')
  )
  SELECT row_number() OVER (
      ORDER BY
        CASE WHEN p_game IN ('reaction','aim','number') THEN score END ASC,
        CASE WHEN p_game NOT IN ('reaction','aim','number') THEN score END DESC,
        created_at ASC
    ),
    username, score, created_at
  FROM best
  WHERE rn = 1
  ORDER BY
    CASE WHEN p_game IN ('reaction','aim','number') THEN score END ASC,
    CASE WHEN p_game NOT IN ('reaction','aim','number') THEN score END DESC,
    created_at ASC
  LIMIT greatest(1, least(coalesce(p_limit, 10), 100));
$function$;
