
create or replace function public.hyperpop_submit_score(p_token uuid, p_game text, p_score double precision)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare v_account uuid;
begin
  select account_id into v_account
  from public.hyperpop_sessions
  where token=p_token and expires_at>now();

  if v_account is null then
    return jsonb_build_object('ok',false,'error','Please log in first.');
  end if;

  if p_game not in ('reaction','clicker','aim','number','frameshot','tictactoe','snake')
     or p_score is null or p_score < 0 then
    return jsonb_build_object('ok',false,'error','Invalid score.');
  end if;

  insert into public.hyperpop_scores(account_id,game,score)
  values(v_account,p_game,p_score);

  return jsonb_build_object('ok',true);
end;
$function$;

create or replace function public.hyperpop_leaderboard(p_game text, p_limit integer default 10)
returns table(rank bigint, username text, score double precision, created_at timestamp with time zone)
language sql
security definer
set search_path to ''
as $function$
  with best as (
    select a.username, s.score, s.created_at,
      row_number() over (
        partition by s.account_id
        order by
          case when p_game in ('reaction','aim','number') then s.score end asc,
          case when p_game not in ('reaction','aim','number') then s.score end desc,
          s.created_at asc
      ) as rn
    from public.hyperpop_scores s
    join public.hyperpop_accounts a on a.id=s.account_id
    where s.game=p_game
      and p_game in ('reaction','clicker','aim','number','frameshot','tictactoe','snake')
  )
  select row_number() over (
    order by
      case when p_game in ('reaction','aim','number') then score end asc,
      case when p_game not in ('reaction','aim','number') then score end desc,
      created_at asc
  ), username, score, created_at
  from best where rn=1
  order by
    case when p_game in ('reaction','aim','number') then score end asc,
    case when p_game not in ('reaction','aim','number') then score end desc,
    created_at asc
  limit greatest(1,least(coalesce(p_limit,10),100));
$function$;
