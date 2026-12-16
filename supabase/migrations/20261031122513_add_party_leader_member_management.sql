create or replace function public.hyperpop_party_kick(p_token uuid,p_member uuid)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_me uuid; v_party uuid; v_leader uuid;
begin
 select account_id into v_me from public.hyperpop_sessions where token=p_token and expires_at>now();
 if v_me is null then return jsonb_build_object('ok',false,'error','Please sign in again.'); end if;
 select party_id into v_party from public.hyperpop_party_members where account_id=v_me;
 if v_party is null then return jsonb_build_object('ok',false,'error','You are not in a party.'); end if;
 select leader_id into v_leader from public.hyperpop_parties where id=v_party;
 if v_leader<>v_me then return jsonb_build_object('ok',false,'error','Only the party leader can remove members.'); end if;
 if p_member=v_me then return jsonb_build_object('ok',false,'error','Use Leave party instead.'); end if;
 delete from public.hyperpop_party_members where party_id=v_party and account_id=p_member;
 if not found then return jsonb_build_object('ok',false,'error','That member is no longer in your party.'); end if;
 delete from public.hyperpop_party_invites where party_id=v_party and invitee_id=p_member;
 return jsonb_build_object('ok',true);
end; $$;
