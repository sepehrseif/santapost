-- Codex-only transaction: disposable identities; no emails, AI, or retained data.
begin;
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
('19121800-0001-4000-8000-000000000001','stamp-check-a@example.invalid',now(),'{"display_name":"Stamp Check A"}'),
('19121800-0002-4000-8000-000000000002','stamp-check-b@example.invalid',now(),'{"display_name":"Stamp Check B"}');
do $$
declare a uuid:='19121800-0001-4000-8000-000000000001'; b uuid:='19121800-0002-4000-8000-000000000002'; item record; balance integer:=300; result integer; caught boolean; assignment uuid; gift uuid;
begin
 if public.purchase_postage(a)<>100 or public.purchase_postage(a)<>100 then raise exception 'FAIL repeat starter coins'; end if;
 update public.player_wallets set coins=300 where user_id=a;
 for item in select * from (values ('st-postmark',10),('st-mystery',15),('sv-robin',10),('sv-postbox',15),('sv-sleigh',15),('sv-reindeer',10),('sv-cocoa',10),('sv-mittens',15),('sv-fox',15),('sv-gingerbread',10),('sv-letterbird',15),('sv-snowglobe',10),('sv-cookie-star',10),('sv-candle-wish',15)) as catalog(id,price) loop
  balance:=balance-item.price;
  result:=public.purchase_postage(a,item.id);
  if result<>balance or public.purchase_postage(a,item.id)<>balance then raise exception 'FAIL price or retry %',item.id; end if;
  if not exists(select 1 from public.market_purchases where user_id=a and item_id=item.id and cost=item.price) then raise exception 'FAIL missing ownership %',item.id; end if;
 end loop;
 if (select count(*) from public.market_purchases where user_id=a)<>14 then raise exception 'FAIL catalog'; end if;
 if public.purchase_postage(b)<>100 then raise exception 'FAIL independent wallet'; end if;
 -- Old 40-coin purchases remain valid and never charge again at the reduced price.
 insert into public.market_purchases(user_id,item_id,cost) values(b,'st-postmark',40);
 update public.player_wallets set coins=60 where user_id=b;
 if public.purchase_postage(b,'st-postmark')<>60 or (select cost from public.market_purchases where user_id=b and item_id='st-postmark')<>40 then raise exception 'FAIL historical purchase changed'; end if;
 update public.player_wallets set coins=0 where user_id=b;
 caught:=false; begin perform public.purchase_postage(b,'sv-snowglobe'); exception when others then caught:=sqlerrm='insufficient'; end;
 if not caught or exists(select 1 from public.market_purchases where user_id=b and item_id='sv-snowglobe') then raise exception 'FAIL overdraft'; end if;
 caught:=false; begin perform public.purchase_postage(a,'invented'); exception when others then caught:=sqlerrm='unavailable'; end;
 if not caught then raise exception 'FAIL unknown stamp'; end if;
 insert into public.worldwide_entries(user_id,alias,available) values(a,'Stamp A',true),(b,'Stamp B',true);
 assignment:=public.choose_worldwide_recipient(a,b,false);
 gift:=public.send_account_gift(a,assignment,'{"card":"folded","message":"A stamped winter wish.","postage":"sv-letterbird","paper":"kraft","ribbon":"twine","bow":"classic","tag":"star","seal":"red","sprig":"holly"}','Stamp A',null);
 perform public.act_on_account_gift(b,gift,'open','');
 if (select payload->>'postage' from public.account_gifts where id=gift)<>'sv-letterbird' then raise exception 'FAIL stamp lost on delivery'; end if;
 if has_function_privilege('authenticated','public.purchase_postage(uuid,text)','EXECUTE') or has_function_privilege('anon','public.purchase_postage(uuid,text)','EXECUTE') then raise exception 'FAIL browser purchase grant'; end if;
 if not (select relrowsecurity from pg_class where oid='public.market_purchases'::regclass) then raise exception 'FAIL RLS'; end if;
end $$;
rollback;
