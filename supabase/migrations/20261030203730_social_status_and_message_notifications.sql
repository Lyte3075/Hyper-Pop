
alter table public.hyperpop_user_presence
  add column if not exists status text not null default 'online';
alter table public.hyperpop_user_presence
  drop constraint if exists hyperpop_user_presence_status_check;
alter table public.hyperpop_user_presence
  add constraint hyperpop_user_presence_status_check
  check (status in ('online','idle','dnd','invisible'));

create or replace function public.hyperpop_set_status(p_token uuid, p_status text)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_me uuid;
begin
  if p_status not in ('online','idle','dnd','invisible') then
    return jsonb_build_object('ok',false,'error','Invalid status.');
  end if;
  select account_id into v_me from public.hyperpop_sessions
    where token=p_token and expires_at>now();
  if v_me is null then return jsonb_build_object('ok',false,'error','Please sign in again.'); end if;
  insert into public.hyperpop_user_presence(account_id,last_seen_at,status)
    values(v_me,now(),p_status)
  on conflict(account_id) do update set last_seen_at=now(),status=excluded.status;
  return jsonb_build_object('ok',true,'status',p_status);
end;
$$;

create or replace function public.hyperpop_social_notifications(p_token uuid)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_me uuid; v_status text; v_count integer; v_messages jsonb;
begin
  select account_id into v_me from public.hyperpop_sessions
    where token=p_token and expires_at>now();
  if v_me is null then return jsonb_build_object('ok',false,'error','Please sign in again.'); end if;
  insert into public.hyperpop_user_presence(account_id,last_seen_at)
    values(v_me,now())
  on conflict(account_id) do update set last_seen_at=now();
  select coalesce(status,'online') into v_status from public.hyperpop_user_presence where account_id=v_me;
  select count(*) into v_count
    from public.hyperpop_conversation_members cm
    join public.hyperpop_messages m on m.conversation_id=cm.conversation_id
    where cm.account_id=v_me and m.sender_id<>v_me
      and m.created_at>coalesce(cm.last_read_at,'epoch'::timestamptz);
  select coalesce(jsonb_agg(x.item order by x.created_at desc),'[]'::jsonb) into v_messages
    from (
      select jsonb_build_object(
        'id',m.id,'conversation_id',m.conversation_id,'sender_id',m.sender_id,
        'username',a.username,'body',left(m.body,180),'created_at',m.created_at
      ) as item,m.created_at
      from public.hyperpop_conversation_members cm
      join public.hyperpop_messages m on m.conversation_id=cm.conversation_id
      join public.hyperpop_accounts a on a.id=m.sender_id
      where cm.account_id=v_me and m.sender_id<>v_me
        and m.created_at>coalesce(cm.last_read_at,'epoch'::timestamptz)
      order by m.created_at desc limit 8
    ) x;
  return jsonb_build_object('ok',true,'unread_count',coalesce(v_count,0),
    'messages',v_messages,'status',coalesce(v_status,'online'));
end;
$$;

revoke all on function public.hyperpop_set_status(uuid,text) from public;
revoke all on function public.hyperpop_social_notifications(uuid) from public;
grant execute on function public.hyperpop_set_status(uuid,text) to anon,authenticated;
grant execute on function public.hyperpop_social_notifications(uuid) to anon,authenticated;

do $$
declare src text;
begin
  select pg_get_functiondef('public.hyperpop_social(uuid,text,jsonb)'::regprocedure) into src;
  src := replace(src,
    'coalesce(p.last_seen_at>now()-interval ''5 minutes'',false) as online',
    '(coalesce(p.status,''online'') in (''online'',''idle'',''dnd'') and p.last_seen_at>now()-interval ''5 minutes'') as online');
  src := replace(src,
    'a.avatar_url,a.bio,',
    'a.avatar_url,a.bio,coalesce(p.status,''online'') as status,');
  src := replace(src,
    '''bio'',z.bio,''online'',z.online,',
    '''bio'',z.bio,''online'',z.online,''status'',z.status,');
  src := replace(src,
    '''username'',a.username,''online'',coalesce(p.last_seen_at>now()-interval ''5 minutes'',false)',
    '''username'',a.username,''online'',(coalesce(p.status,''online'') in (''online'',''idle'',''dnd'') and p.last_seen_at>now()-interval ''5 minutes''),''status'',coalesce(p.status,''online'')');
  execute src;
end $$;
