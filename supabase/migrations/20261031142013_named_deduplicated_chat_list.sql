
create or replace function public.hyperpop_chat_list_named(p_token uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid;
  v_conversations jsonb;
begin
  select s.account_id into v_me
  from public.hyperpop_sessions s
  where s.token = p_token and s.expires_at > now();

  if v_me is null then
    return jsonb_build_object('ok', false, 'error', 'Please sign in again to use social features.');
  end if;

  with ranked as (
    select distinct on (
      case when c.kind = 'direct' then coalesce(peer.account_id, c.id) else c.id end
    )
      c.id, c.kind, c.title, c.created_at, peer.username as peer_username,
      exists (
        select 1 from public.hyperpop_messages m
        where m.conversation_id = c.id
          and m.sender_id <> v_me
          and m.created_at > coalesce(cm.last_read_at, 'epoch'::timestamptz)
      ) as unread,
      case when c.kind = 'direct' then coalesce(peer.account_id, c.id) else c.id end as unique_key
    from public.hyperpop_conversation_members cm
    join public.hyperpop_conversations c on c.id = cm.conversation_id
    left join lateral (
      select a.id as account_id, a.username
      from public.hyperpop_conversation_members other_member
      join public.hyperpop_accounts a on a.id = other_member.account_id
      where other_member.conversation_id = c.id
        and other_member.account_id <> v_me
      order by a.username
      limit 1
    ) peer on c.kind = 'direct'
    where cm.account_id = v_me
    order by
      case when c.kind = 'direct' then coalesce(peer.account_id, c.id) else c.id end,
      c.created_at desc
  )
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', id,
        'title', case
          when kind = 'direct' then '@' || coalesce(peer_username, 'Unknown')
          else coalesce(nullif(title, ''), 'Group chat')
        end,
        'unread', unread
      ) order by created_at desc
    ),
    '[]'::jsonb
  ) into v_conversations
  from ranked;

  return jsonb_build_object('ok', true, 'conversations', v_conversations);
end;
$$;

grant execute on function public.hyperpop_chat_list_named(uuid) to anon, authenticated;
