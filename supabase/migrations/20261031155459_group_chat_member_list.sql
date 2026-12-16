create or replace function public.hyperpop_group_members(p_token uuid, p_conversation_id uuid)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_me uuid;
begin
 select account_id into v_me from public.hyperpop_sessions where token=p_token and expires_at>now();
 if v_me is null then return jsonb_build_object('ok',false,'error','Please sign in again.'); end if;
 if not exists(select 1 from public.hyperpop_conversation_members where conversation_id=p_conversation_id and account_id=v_me) then
  return jsonb_build_object('ok',false,'error','Group chat not found.');
 end if;
 return jsonb_build_object('ok',true,'members',coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'username',a.username)) from public.hyperpop_conversation_members cm join public.hyperpop_accounts a on a.id=cm.account_id where cm.conversation_id=p_conversation_id),'[]'::jsonb));
end; $$;
