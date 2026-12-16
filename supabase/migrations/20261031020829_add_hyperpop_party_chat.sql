
alter table public.hyperpop_conversations
  add column if not exists party_id uuid references public.hyperpop_parties(id) on delete cascade;
create unique index if not exists hyperpop_conversations_party_id_unique
  on public.hyperpop_conversations(party_id) where party_id is not null;

create or replace function public.hyperpop_party_chat(p_token uuid, p_action text, p_data jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid;
  v_party uuid;
  v_conversation uuid;
  v_body text;
begin
  select account_id into v_me
  from public.hyperpop_sessions
  where token=p_token and expires_at>now();
  if v_me is null then
    return jsonb_build_object('ok',false,'error','Please sign in again.');
  end if;

  select party_id into v_party
  from public.hyperpop_party_members
  where account_id=v_me
  limit 1;
  if v_party is null then
    return jsonb_build_object('ok',false,'error','Join a party to use party chat.');
  end if;

  insert into public.hyperpop_conversations(kind,title,created_by,party_id)
  values('party','Party chat',(select leader_id from public.hyperpop_parties where id=v_party),v_party)
  on conflict (party_id) where party_id is not null do nothing;

  select id into v_conversation
  from public.hyperpop_conversations where party_id=v_party;

  insert into public.hyperpop_conversation_members(conversation_id,account_id)
  select v_conversation,account_id
  from public.hyperpop_party_members where party_id=v_party
  on conflict(conversation_id,account_id) do nothing;

  delete from public.hyperpop_conversation_members cm
  where cm.conversation_id=v_conversation
    and not exists(select 1 from public.hyperpop_party_members pm
                   where pm.party_id=v_party and pm.account_id=cm.account_id);

  if p_action='get' then
    update public.hyperpop_conversation_members
      set last_read_at=now()
      where conversation_id=v_conversation and account_id=v_me;
    return jsonb_build_object(
      'ok',true,
      'conversation_id',v_conversation,
      'messages',coalesce((
        select jsonb_agg(z) from (
          select jsonb_build_object(
            'id',m.id,'sender_id',m.sender_id,'username',a.username,
            'body',m.body,'created_at',m.created_at
          ) as z
          from public.hyperpop_messages m
          join public.hyperpop_accounts a on a.id=m.sender_id
          where m.conversation_id=v_conversation
          order by m.created_at desc limit 100
        ) q
      ),'[]'::jsonb)
    );
  elsif p_action='send' then
    v_body:=left(trim(coalesce(p_data->>'body','')),1000);
    if length(v_body)<1 then return jsonb_build_object('ok',false,'error','Message cannot be empty.'); end if;
    insert into public.hyperpop_messages(conversation_id,sender_id,body)
    values(v_conversation,v_me,v_body);
    return jsonb_build_object('ok',true);
  end if;
  return jsonb_build_object('ok',false,'error','Unknown party chat action.');
end;
$$;
