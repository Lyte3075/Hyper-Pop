ALTER TABLE public.hyperpop_scores
  ADD COLUMN username text;

UPDATE public.hyperpop_scores AS scores
SET username = accounts.username
FROM public.hyperpop_accounts AS accounts
WHERE accounts.id = scores.account_id;

ALTER TABLE public.hyperpop_scores
  ALTER COLUMN username SET NOT NULL;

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
     OR p_score IS NULL OR p_score < 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Invalid score.');
  END IF;

  INSERT INTO public.hyperpop_scores(account_id, username, game, score)
  VALUES (v_account, v_username, p_game, p_score);

  RETURN jsonb_build_object('ok', true);
END;
$function$;
