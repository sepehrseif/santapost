-- Supplied by Codex for one managed migration; do not execute as unrecorded DDL.
-- Preserve existing ownership and historical 40-coin purchase records.
alter table public.market_purchases drop constraint market_purchases_item_id_check;
alter table public.market_purchases add constraint market_purchases_item_id_check check(item_id in ('st-postmark', 'st-mystery', 'sv-robin', 'sv-postbox', 'sv-sleigh', 'sv-reindeer', 'sv-cocoa', 'sv-mittens', 'sv-fox', 'sv-gingerbread', 'sv-letterbird', 'sv-snowglobe', 'sv-cookie-star', 'sv-candle-wish'));
alter table public.market_purchases drop constraint market_purchases_cost_check;
alter table public.market_purchases add constraint market_purchases_cost_check check(cost in (10,15,40));
create or replace function public.purchase_postage(p_actor uuid,p_item text default null) returns integer
language plpgsql security definer set search_path='' as $$
declare balance integer; price integer;
begin
 if not exists(select 1 from auth.users where id=p_actor and email_confirmed_at is not null) then raise exception 'verified'; end if;
 insert into public.player_wallets(user_id) values(p_actor) on conflict do nothing;
 select coins into balance from public.player_wallets where user_id=p_actor for update;
 if p_item is null then return balance; end if;
 select c.cost into price from (values
 ('st-postmark',10),
 ('st-mystery',15),
 ('sv-robin',10),
 ('sv-postbox',15),
 ('sv-sleigh',15),
 ('sv-reindeer',10),
 ('sv-cocoa',10),
 ('sv-mittens',15),
 ('sv-fox',15),
 ('sv-gingerbread',10),
 ('sv-letterbird',15),
 ('sv-snowglobe',10),
 ('sv-cookie-star',10),
 ('sv-candle-wish',15)
 ) as c(id,cost) where c.id=p_item;
 if price is null then raise exception 'unavailable'; end if;
 if exists(select 1 from public.market_purchases where user_id=p_actor and item_id=p_item) then return balance; end if;
 if balance<price then raise exception 'insufficient'; end if;
 insert into public.market_purchases(user_id,item_id,cost) values(p_actor,p_item,price);
 update public.player_wallets set coins=coins-price where user_id=p_actor returning coins into balance;
 return balance;
end $$;
revoke all on function public.purchase_postage(uuid,text) from public,anon,authenticated;
grant execute on function public.purchase_postage(uuid,text) to service_role;
