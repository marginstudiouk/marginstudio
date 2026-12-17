begin;
create table if not exists public.packages (
 id uuid primary key default gen_random_uuid(),
 slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 name text not null check (length(trim(name)) > 0),
 price text not null,
 cadence text not null default 'one-off',
 description text not null,
 includes text[] not null default '{}',
 exclusions text not null default '',
 timescale text not null default '',
 note text not null default '',
 who_for text not null default '',
 image_url text,
 service_slug text not null,
 audiences text[] not null default '{authors}' check (cardinality(audiences)>0 and audiences <@ array['authors','publishers','bookish-brands']::text[]),
 availability text not null default 'available' check (availability in ('available','limited','unavailable')),
 published boolean not null default false,
 display_order integer not null default 0,
 created_at timestamptz not null default now()
);
alter table public.packages enable row level security;
revoke all on public.packages from anon, authenticated;
grant select on public.packages to anon, authenticated;
grant insert, update, delete on public.packages to authenticated;
drop policy if exists packages_public_read on public.packages;
create policy packages_public_read on public.packages for select to anon, authenticated using (published or public.is_admin());
drop policy if exists packages_admin_write on public.packages;
create policy packages_admin_write on public.packages for all to authenticated using (public.is_admin()) with check (public.is_admin());
insert into public.packages (slug,name,price,cadence,description,includes,note,who_for,service_slug,published,display_order) values ('author-branding-essentials','Author Branding Essentials','£300','one-off','A complete, considered brand foundation designed specifically for authors and literary projects.',array['Primary logo','Secondary logo','Submarks','Colour palette','Typography','Social media templates (including post covers)','Media kit','Clear brand guidelines'],'Delivered fully packaged, including editable Canva templates for ease of use.','Authors, whether publishing independently or with a traditional publisher, who need a clear identity in place before they start promoting their books. You get one consistent look and a set of files you can use everywhere, from social media to press.','branding',true,0) on conflict (slug) do nothing;
insert into public.packages (slug,name,price,cadence,description,includes,note,who_for,service_slug,published,display_order) values ('social-media-retainer','Social Media Retainer','£250','per month','Consistent, professionally designed content to support your writing life and ongoing book promotion in a way that feels authentic and personal to you.',array['16 feed posts per month','Content aligned with your brand, releases, and wider marketing activity','Stay visible without constant pressure to perform online'],'Three-month minimum commitment. Payment for retainers is monthly in advance.','Authors who want to stay visible around their releases and in between them, without having to design and plan every post themselves.','social-media',true,10) on conflict (slug) do nothing;
insert into public.packages (slug,name,price,cadence,description,includes,note,who_for,service_slug,published,display_order) values ('custom-social-media-templates','Custom Social Media Templates','£100','one-off','Flexible, ready-to-use templates for authors who want marketing assets tailored to their needs, not a one-size-fits-all look.',array['10 custom-designed post templates','Shaped around your existing branding, tone, and platforms','Designed to slot into your wider marketing activity'],'Delivered in Canva for easy reuse and adaptation.','Authors who already know their branding, tone and platforms and want ready-made assets built around them, rather than a generic template pack.','social-media',true,20) on conflict (slug) do nothing;
commit;
