create or replace function public.hyperpop_leaderboard(p_game text, p_limit integer default 10)
returns table(rank bigint, username text, score double precision, created_at timestamptz)
language sql
security definer
set search_path = ''
as $function$
  with best as (
    select a.username, s.score, s.created_at,
      row_number() over (
        partition by s.account_id
        order by
          case when p_game = 'reaction' then s.score end asc,
          case when p_game <> 'reaction' then s.score end desc,
          s.created_at asc
      ) as rn
    from public.hyperpop_scores s
    join public.hyperpop_accounts a on a.id=s.account_id
    where s.game=p_game
  )
  select row_number() over (
    order by
      case when p_game = 'reaction' then score end asc,
      case when p_game <> 'reaction' then score end desc,
      created_at asc
  ), username, score, created_at
  from best where rn=1
  order by
    case when p_game = 'reaction' then score end asc,
    case when p_game <> 'reaction' then score end desc,
    created_at asc
  limit greatest(1,least(coalesce(p_limit,10),100));
$function$;
grant execute on function public.hyperpop_leaderboard(text,integer) to anon, authenticated;
