-- Digital Heroes web-to-print: database schema (Supabase / Postgres)
-- Already applied to the live project. Kept here as documentation.

create table profiles(
  id uuid primary key references auth.users on delete cascade,
  email text,
  role text not null default 'customer'   -- 'customer' or 'admin'
);

create table products(
  id serial primary key, slug text unique, name text, division text,
  base numeric, per_cm2 numeric,          -- pricing inputs
  materials jsonb,                        -- {"Paper":1,"Vinyl":1.4} price multipliers
  tiers jsonb,                            -- [{"min":100,"pct":10}] volume discounts
  min_mm int default 20, max_mm int default 600, bleed_mm numeric default 3
);

create table orders(
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id),
  product_id int references products(id),
  config jsonb, qty int, total numeric,
  status text default 'proof',            -- quote, order, artwork, proof, production, completed
  created_at timestamptz default now(),
  archived boolean default false
);

create table proofs(
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  version int,                            -- v1, v2, ...
  design jsonb,
  status text default 'pending',          -- pending, approved, changes_requested
  note text, approved_by uuid, approved_at timestamptz,
  created_at timestamptz default now(),
  unique(order_id, version)
);

-- Creates a profile row on signup
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id,email) values(new.id,new.email)
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_signup after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row level security: customers only read their own data.
-- All writes go through server APIs using the service-role key.
alter table profiles enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table proofs enable row level security;
create policy "products public" on products for select using(true);
create policy "own profile" on profiles for select using(auth.uid()=id);
create policy "own orders" on orders for select using(auth.uid()=user_id);
create policy "own proofs" on proofs for select using(
  exists(select 1 from orders o where o.id=order_id and o.user_id=auth.uid()));

-- Table privileges
grant usage on schema public to anon, authenticated, service_role;
grant select on public.products to anon, authenticated;
grant select on public.profiles, public.orders, public.proofs to authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- Seed data: the six print divisions
insert into products(slug,name,division,base,per_cm2,materials,tiers,min_mm,max_mm) values
('labels','Labels & Stickers','Labels & stickers',0.8,0.02,'{"Paper":1,"Vinyl":1.4,"Clear":1.6}','[{"min":100,"pct":10},{"min":500,"pct":20}]',20,300),
('race-numbers','Race & Event Numbers','Race & event numbers',0.5,0.01,'{"Tyvek":1,"Paper":0.8}','[{"min":100,"pct":10},{"min":500,"pct":25}]',100,300),
('mtb-boards','MTB Boards','MTB boards',1.2,0.03,'{"Coroplast":1,"PVC":1.5}','[{"min":50,"pct":10},{"min":200,"pct":18}]',100,300),
('stamps','Stamps','Stamps',6,0.15,'{"Self-inking":1,"Wood handle":0.8}','[{"min":10,"pct":8},{"min":50,"pct":15}]',20,100),
('trophies','Trophies','Trophies',9,0.1,'{"Acrylic":1,"Wood":1.3,"Metal plate":1.6}','[{"min":20,"pct":10},{"min":100,"pct":20}]',50,300),
('laser-cut','Laser-cut Work','Laser-cut work',4,0.08,'{"MDF":1,"Acrylic":1.5,"Plywood":1.2}','[{"min":25,"pct":10},{"min":100,"pct":20}]',20,600);
