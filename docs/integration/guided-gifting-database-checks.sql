-- Codex checks only: synthetic accounts; no AI calls, emails, or retained data.
begin;
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
('18000000-0001-4000-8000-000000000001','santa-guided-a@example.invalid',now(),'{"display_name":"Guided A"}'),
('18000000-0002-4000-8000-000000000002','santa-guided-b@example.invalid',now(),'{"display_name":"Guided B"}'),
('18000000-0003-4000-8000-000000000003','santa-guided-c@example.invalid',now(),'{"display_name":"Guided C"}');
insert into public.worldwide_entries(user_id,alias,available) values
('18000000-0001-4000-8000-000000000001','Guided A',true),
('18000000-0002-4000-8000-000000000002','Guided B',true),
('18000000-0003-4000-8000-000000000003','Guided C',true);
do $$
declare a uuid:='18000000-0001-4000-8000-000000000001'; b uuid:='18000000-0002-4000-8000-000000000002'; c uuid:='18000000-0003-4000-8000-000000000003'; x uuid; g uuid; t uuid; n uuid:='18000000-0004-4000-8000-000000000004'; caught boolean; tbl text;
parcel jsonb:='{"card":"airmail","message":"A letter for a book lover.","ornament":"orn-book","postage":"st-mystery","paper":"pastel","ribbon":"twine","bow":"classic","tag":"star","seal":"blue","sprig":"holly"}';
begin
 if public.purchase_postage(a)<>100 or public.purchase_postage(a)<>100 then raise exception 'FAIL duplicate starter grant'; end if;
 if public.purchase_postage(a,'st-mystery')<>85 or public.purchase_postage(a,'st-mystery')<>85 then raise exception 'FAIL duplicate purchase charged twice'; end if;
 if public.purchase_postage(a,'st-postmark')<>75 then raise exception 'FAIL incorrect balance'; end if;
 caught:=false; begin perform public.purchase_postage(a,'forged'); exception when others then caught:=true; end;
 if not caught then raise exception 'FAIL unknown paid item'; end if;
 -- A purchase can never alter somebody else's balance or accept a caller price.
 if public.purchase_postage(b)<>100 then raise exception 'FAIL balance shared between players'; end if;
 x:=public.choose_worldwide_recipient(a,b,false);
 g:=public.send_account_gift(a,x,parcel,'Guided A',null);
 if (select payload->>'ornament' from public.account_gifts where id=g)<>'orn-book' then raise exception 'FAIL lost ornament'; end if;
 if (select payload->>'postage' from public.account_gifts where id=g)<>'st-mystery' then raise exception 'FAIL lost postage'; end if;
 caught:=false; begin perform public.gift_chat_action(a,'request',g); exception when others then caught:=true; end;
 if not caught then raise exception 'FAIL chat before unwrap'; end if;
 perform public.act_on_account_gift(b,g,'open','');
 caught:=false; begin perform public.gift_chat_action(c,'request',g); exception when others then caught:=true; end;
 if not caught then raise exception 'FAIL stranger chat'; end if;
 t:=public.gift_chat_action(a,'request',g);
 if public.gift_chat_action(a,'request',g)<>t then raise exception 'FAIL duplicate friendship'; end if;
 caught:=false; begin perform public.gift_chat_action(a,'accept',null,t); exception when others then caught:=true; end;
 if not caught then raise exception 'FAIL requester self-accept'; end if;
 caught:=false; begin perform public.gift_chat_action(a,'send',null,t,n,'Too early'); exception when others then caught:=true; end;
 if not caught then raise exception 'FAIL message before acceptance'; end if;
 perform public.gift_chat_action(b,'accept',null,t);
 perform public.gift_chat_action(a,'send',null,t,n,'Merry Christmas!');
 perform public.gift_chat_action(a,'send',null,t,n,'Merry Christmas!');
 if (select count(*) from public.gift_messages where friendship_id=t)<>1 then raise exception 'FAIL duplicate message'; end if;
 caught:=false; begin perform public.gift_chat_action(c,'send',null,t,gen_random_uuid(),'Stranger'); exception when others then caught:=true; end;
 if not caught then raise exception 'FAIL stranger message'; end if;
 perform public.gift_chat_action(b,'read',null,t);
 if (select read_b from public.gift_friendships where id=t) is null then raise exception 'FAIL read acknowledgement'; end if;
 perform public.gift_chat_action(b,'report',null,t,null,'Test report only');
 perform public.gift_chat_action(b,'block',null,t);
 caught:=false; begin perform public.gift_chat_action(a,'send',null,t,gen_random_uuid(),'Blocked'); exception when others then caught:=true; end;
 if not caught then raise exception 'FAIL blocked message'; end if;
 -- A permanent anonymous giver must initiate consent before the recipient can request chat.
 x:=public.choose_worldwide_recipient(c,b,false); g:=public.send_account_gift(c,x,parcel,'Guided C',null);
 update public.account_gifts set reveal_sender='secret',opened_at=now() where id=g;
 caught:=false; begin perform public.gift_chat_action(b,'request',g); exception when others then caught:=true; end;
 if not caught then raise exception 'FAIL anonymous identity reveal'; end if;
 perform public.gift_chat_action(c,'request',g);
 if not public.claim_gift_email(c,g) or public.claim_gift_email(c,g) then raise exception 'FAIL duplicate email claim'; end if;
 update public.gift_email_outbox set status='failed' where gift_id=g;
 if not public.claim_gift_email(c,g) then raise exception 'FAIL email retry'; end if;
 update public.gift_email_outbox set status='submitted' where gift_id=g;
 if public.claim_gift_email(c,g) then raise exception 'FAIL resubmitted email'; end if;
 caught:=false; begin perform public.claim_gift_email(a,g); exception when others then caught:=true; end;
 if not caught then raise exception 'FAIL unrelated email retry'; end if;
 foreach tbl in array array['player_wallets','market_purchases','gift_friendships','gift_messages','gift_reports','gift_email_outbox'] loop
  if has_table_privilege('authenticated','public.'||tbl,'SELECT') or has_table_privilege('anon','public.'||tbl,'INSERT') then raise exception 'FAIL table grant %',tbl; end if;
  if not (select relrowsecurity from pg_class where oid=('public.'||tbl)::regclass) then raise exception 'FAIL RLS %',tbl; end if;
 end loop;
 if has_function_privilege('authenticated','public.purchase_postage(uuid,text)','EXECUTE') or has_function_privilege('anon','public.gift_chat_action(uuid,text,uuid,uuid,uuid,text)','EXECUTE') then raise exception 'FAIL RPC grant'; end if;
end $$;
rollback;
