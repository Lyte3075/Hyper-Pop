create or replace function public.hyperpop_public_profile(p_username text)
returns jsonb
language sql
security definer
set search_path = ''
as $function$
  select coalesce(
    (
      select jsonb_build_object(
        'ok', true,
        'username', a.username,
        'display_name', a.display_name,
        'avatar_url', a.avatar_url,
        'bio', a.bio,
        'created_at', a.created_at
      )
      from public.hyperpop_accounts a
      where lower(a.username) = lower(trim(coalesce(p_username, '')))
      limit 1
    ),
    jsonb_build_object('ok', false, 'error', 'That profile could not be found.')
  );
$function$;

revoke all on function public.hyperpop_public_profile(text) from public;
grant execute on function public.hyperpop_public_profile(text) to anon, authenticated;
