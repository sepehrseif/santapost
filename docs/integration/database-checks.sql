-- Run only after the managed migration, in one transaction. All fixtures roll back.
begin;
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
('10000000-0001-4000-8000-000000000001','santa-integration-a@example.invalid',now(),'{"display_name":"Integration A"}'),
('10000000-0002-4000-8000-000000000002','santa-integration-b@example.invalid',now(),'{"display_name":"Integration B"}'),
('10000000-0003-4000-8000-000000000003','santa-integration-c@example.invalid',now(),'{"display_name":"Integration C"}');
insert into public.worldwide_entries(user_id,alias,available) values
('10000000-0001-4000-8000-000000000001','Winter A',true),
('10000000-0002-4000-8000-000000000002','Winter B',true),
('10000000-0003-4000-8000-000000000003','Winter C',true);
insert into public.clubs(id,organizer_id,name) values('20000000-0000-4000-8000-000000000001','10000000-0001-4000-8000-000000000001','Integration test club');
insert into public.club_members(club_id,user_id,role,display_name) values
('20000000-0000-4000-8000-000000000001','10000000-0001-4000-8000-000000000001','organizer','A'),
('20000000-0000-4000-8000-000000000001','10000000-0002-4000-8000-000000000002','member','B'),
('20000000-0000-4000-8000-000000000001','10000000-0003-4000-8000-000000000003','member','C');
do $$
declare a uuid:='10000000-0001-4000-8000-000000000001'; b uuid:='10000000-0002-4000-8000-000000000002'; c uuid:='10000000-0003-4000-8000-000000000003'; club uuid:='20000000-0000-4000-8000-000000000001'; r uuid; r2 uuid; x uuid; y uuid; g uuid; caught boolean; i int;
parcel jsonb:='{"card":"folded","message":"A little winter magic.","paper":"pastel","ribbon":"string","bow":"knot","tag":"star","seal":"blue","sprig":"holly"}';
begin
  caught:=false; begin perform public.start_club_round(b,club,jsonb_build_object(a,b,b,c,c,a)); exception when others then caught:=true; end;
  if not caught then raise exception 'FAIL non-organizer can draw'; end if;
  r:=public.start_club_round(a,club,jsonb_build_object(a,b,b,c,c,a));
  r2:=public.start_club_round(a,club,jsonb_build_object(a,c,c,b,b,a));
  if r<>r2 or (select count(*) from public.exchange_assignments where club_id=club)<>3 then raise exception 'FAIL duplicate club round'; end if;
  caught:=false; begin update public.club_members set membership_status='removed' where club_id=club and user_id=b; exception when others then caught:=true; end;
  if not caught then raise exception 'FAIL membership race guard'; end if;
  caught:=false; begin perform public.choose_worldwide_recipient(a,a,false); exception when others then caught:=true; end;
  if not caught then raise exception 'FAIL self matching'; end if;
  x:=public.choose_worldwide_recipient(a,b,true); y:=public.choose_worldwide_recipient(a,b,true);
  if x<>y then raise exception 'FAIL duplicate reservation'; end if;
  for i in 1..10 loop if not public.claim_ai_request(a,x) then raise exception 'FAIL premature AI limit'; end if; end loop;
  if public.claim_ai_request(a,x) then raise exception 'FAIL AI daily budget'; end if;
  caught:=false; begin perform public.send_account_gift(c,x,parcel,'C',null); exception when others then caught:=true; end;
  if not caught then raise exception 'FAIL send another giver assignment'; end if;
  caught:=false; begin perform public.send_account_gift(a,x,'{}','A',null); exception when others then caught:=true; end;
  if not caught then raise exception 'FAIL missing parcel fields'; end if;
  g:=public.send_account_gift(a,x,parcel,'A',null);
  if public.send_account_gift(a,x,parcel,'A',null)<>g or (select count(*) from public.account_gifts where assignment_id=x)<>1 then raise exception 'FAIL duplicate send'; end if;
  if (select count(*) from public.notifications where user_id=b and related_entity_id=g and type='gift_received')<>1 then raise exception 'FAIL duplicate notification'; end if;
  caught:=false; begin perform public.act_on_account_gift(c,g,'open',''); exception when others then caught:=true; end;
  if not caught then raise exception 'FAIL unauthorized open'; end if;
  perform public.act_on_account_gift(b,g,'open',''); perform public.act_on_account_gift(b,g,'open','');
  if (select count(*) from public.notifications where related_entity_id=g and type='gift_opened')<>1 then raise exception 'FAIL duplicate open notice'; end if;
  perform public.act_on_account_gift(b,g,'react','Made me smile');
  perform public.act_on_account_gift(b,g,'thank','Thank you!');
  if (select thank_you from public.account_gifts where id=g)<>'Thank you!' then raise exception 'FAIL thank you'; end if;
  x:=public.choose_worldwide_recipient(a,c,false); update public.exchange_assignments set expires_at=now()-interval '1 minute' where id=x;
  caught:=false; begin perform public.send_account_gift(a,x,parcel,'A',null); exception when others then caught:=true; end;
  if not caught then raise exception 'FAIL expired reservation'; end if;
  if has_table_privilege('authenticated','public.account_gifts','SELECT') or has_table_privilege('anon','public.player_tastes','SELECT') then raise exception 'FAIL private table grants'; end if;
  if has_function_privilege('authenticated','public.start_club_round(uuid,uuid,jsonb)','EXECUTE') or has_function_privilege('anon','public.send_account_gift(uuid,uuid,jsonb,text,jsonb)','EXECUTE') then raise exception 'FAIL privileged RPC grants'; end if;
end $$;
insert into public.account_collections(user_id,state,version) values
('10000000-0001-4000-8000-000000000001','{"test":"A"}',1),('10000000-0002-4000-8000-000000000002','{"test":"B"}',1);
insert into public.player_tastes(user_id,answers) values
('10000000-0001-4000-8000-000000000001','{"evening":"Private A"}'),('10000000-0002-4000-8000-000000000002','{"evening":"Private B"}');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"10000000-0001-4000-8000-000000000001","role":"authenticated"}',true);
do $$
begin
 if (select count(*) from public.account_collections)<>1 then raise exception 'FAIL cross-account collection read'; end if;
 if (select count(*) from public.player_tastes)<>1 then raise exception 'FAIL cross-account private answers'; end if;
 update public.account_collections set state='{"changed":true}',version=2 where user_id='10000000-0002-4000-8000-000000000002';
 if found then raise exception 'FAIL cross-account collection write'; end if;
 update public.account_collections set state='{"version":2}',version=2 where user_id='10000000-0001-4000-8000-000000000001' and version=1;
 if not found then raise exception 'FAIL owner collection write'; end if;
 update public.account_collections set state='{"stale":true}',version=2 where user_id='10000000-0001-4000-8000-000000000001' and version=1;
 if found then raise exception 'FAIL stale version overwrote newer data'; end if;
end $$;
reset role;
rollback;
