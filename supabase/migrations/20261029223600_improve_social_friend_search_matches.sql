do $migration$ declare v text; begin v:=pg_get_functiondef('public.hyperpop_social(uuid,text,jsonb)'::regprocedure); if position($old$elsif p_action='friend_search' then
   return jsonb_build_object('ok',true,'results',coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'username',a.username))
    from public.hyperpop_accounts a where lower(a.username) like '%'||lower(left(coalesce(p_data->>'query',''),20))||'%'
    and a.id<>v_me and not exists(select 1 from public.hyperpop_user_blocks b where (b.blocker_id=v_me and b.blocked_id=a.id) or (b.blocker_id=a.id and b.blocked_id=v_me))
    and not exists(select 1 from public.hyperpop_friendships f where (f.requester_id=v_me and f.addressee_id=a.id) or (f.requester_id=a.id and f.addressee_id=v_me))
    order by a.username limit 20),'[]'::jsonb));$old$ in v)=0 then raise exception 'Expected friend_search branch was not found'; end if; v:=replace(v,$old$elsif p_action='friend_search' then
   return jsonb_build_object('ok',true,'results',coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'username',a.username))
    from public.hyperpop_accounts a where lower(a.username) like '%'||lower(left(coalesce(p_data->>'query',''),20))||'%'
    and a.id<>v_me and not exists(select 1 from public.hyperpop_user_blocks b where (b.blocker_id=v_me and b.blocked_id=a.id) or (b.blocker_id=a.id and b.blocked_id=v_me))
    and not exists(select 1 from public.hyperpop_friendships f where (f.requester_id=v_me and f.addressee_id=a.id) or (f.requester_id=a.id and f.addressee_id=v_me))
    order by a.username limit 20),'[]'::jsonb));$old$,$new$elsif p_action='friend_search' then
   return jsonb_build_object('ok',true,'results',coalesce((
     select jsonb_agg(jsonb_build_object('id',z.id,'username',z.username,'display_name',z.display_name,'avatar_url',z.avatar_url,'bio',z.bio,'online',z.online,'is_friend',z.is_friend,'request_sent',z.request_sent,'request_received',z.request_received,'friendship_id',z.friendship_id) order by z.match_rank,z.username)
     from (
       select a.id,a.username,a.display_name,a.avatar_url,a.bio,
         coalesce(p.last_seen_at>now()-interval '5 minutes',false) as online,
         coalesce(f.status='accepted',false) as is_friend,
         coalesce(f.status='pending' and f.requester_id=v_me,false) as request_sent,
         coalesce(f.status='pending' and f.addressee_id=v_me,false) as request_received,
         f.id as friendship_id,
         case when lower(a.username)=lower(left(trim(coalesce(p_data->>'query','')),20)) then 0
              when lower(a.username) like lower(left(trim(coalesce(p_data->>'query','')),20))||'%' then 1
              when lower(a.username) like '%'||lower(left(trim(coalesce(p_data->>'query','')),20))||'%' then 2
              when lower(coalesce(a.display_name,'')) like '%'||lower(left(trim(coalesce(p_data->>'query','')),20))||'%' then 3 else 4 end as match_rank
       from public.hyperpop_accounts a
       left join public.hyperpop_user_presence p on p.account_id=a.id
       left join lateral (select ff.* from public.hyperpop_friendships ff where (ff.requester_id=v_me and ff.addressee_id=a.id) or (ff.requester_id=a.id and ff.addressee_id=v_me) order by case ff.status when 'accepted' then 0 when 'pending' then 1 else 2 end limit 1) f on true
       where a.id<>v_me
         and (lower(a.username) like '%'||lower(left(trim(coalesce(p_data->>'query','')),20))||'%' or lower(coalesce(a.display_name,'')) like '%'||lower(left(trim(coalesce(p_data->>'query','')),20))||'%')
         and not exists(select 1 from public.hyperpop_user_blocks b where (b.blocker_id=v_me and b.blocked_id=a.id) or (b.blocker_id=a.id and b.blocked_id=v_me))
       order by match_rank,a.username limit 20
     ) z
   ),'[]'::jsonb));$new$); execute v; end $migration$;
