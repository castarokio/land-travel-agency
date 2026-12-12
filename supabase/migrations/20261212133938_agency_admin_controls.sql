create table public.website_content (
  id text primary key check (id in ('draft','published')),
  content jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object' and octet_length(content::text) <= 450000),
  revision uuid not null default gen_random_uuid(),
  updated_at timestamptz
);

insert into public.website_content (id) values ('draft'), ('published');
alter table public.website_content enable row level security;
revoke all on public.website_content from public, anon, authenticated;
grant select on public.website_content to anon, authenticated;
grant update (content, revision, updated_at) on public.website_content to authenticated;

create policy "Website visitors read published content" on public.website_content
for select to anon, authenticated using (id = 'published');

create policy "Administrators read the website draft" on public.website_content
for select to authenticated using ((select role from public.profiles where id = (select auth.uid())) = 'admin');

create policy "Administrators edit website content" on public.website_content
for update to authenticated
using ((select role from public.profiles where id = (select auth.uid())) = 'admin')
with check ((select role from public.profiles where id = (select auth.uid())) = 'admin');

create function public.save_website_content(expected_revision uuid, next_content jsonb, publish_changes boolean)
returns table (revision uuid, updated_at timestamptz)
language plpgsql security invoker set search_path = '' as $$
declare
  next_revision uuid := gen_random_uuid();
  saved_at timestamptz := now();
begin
  update public.website_content w set content = next_content, revision = next_revision, updated_at = saved_at
    where w.id = 'draft' and w.revision = expected_revision;
  if not found then return; end if;
  if publish_changes then
    update public.website_content w set content = next_content, revision = next_revision, updated_at = saved_at
      where w.id = 'published';
    if not found then raise exception 'Published row is unavailable'; end if;
  end if;
  return query select next_revision, saved_at;
end;
$$;
revoke all on function public.save_website_content(uuid,jsonb,boolean) from public, anon;
grant execute on function public.save_website_content(uuid,jsonb,boolean) to authenticated;

alter table public.travel_packages
  add column bookable boolean not null default true,
  add column featured boolean not null default false,
  add column opens_on date,
  add column closes_on date,
  add column editorial jsonb not null default '{}'::jsonb check (jsonb_typeof(editorial) = 'object' and octet_length(editorial::text) <= 55000),
  add constraint travel_packages_valid_window check (opens_on is null or closes_on is null or opens_on <= closes_on);

grant update (bookable, featured, opens_on, closes_on, editorial) on public.travel_packages to authenticated;

drop policy "Visitors can submit new inquiries" on public.inquiries;
create policy "Visitors can submit new inquiries" on public.inquiries
for insert to anon, authenticated
with check (status = 'new' and (offer_id is null or exists (
  select 1 from public.travel_packages
  where id = offer_id and status = 'published' and bookable
  and (opens_on is null or opens_on <= timezone('Africa/Algiers', now())::date)
  and (closes_on is null or closes_on >= timezone('Africa/Algiers', now())::date)
)));

alter table public.inquiries
  add column priority text not null default 'normal' check (priority in ('normal','urgent')),
  add column decision text not null default 'pending' check (decision in ('pending','accepted','declined')),
  add column staff_note text not null default '' check (char_length(staff_note) <= 5000),
  add column revision uuid not null default gen_random_uuid(),
  add column activity jsonb not null default '[]'::jsonb check (jsonb_typeof(activity) = 'array');

-- Visitor access is limited to the public form fields, irrespective of project defaults.
revoke insert on public.inquiries from public, anon, authenticated;
grant insert (name, phone, email, service_type, destination_or_package, message, preferred_contact, offer_id)
  on public.inquiries to anon, authenticated;
grant update (priority, decision, staff_note, revision) on public.inquiries to authenticated;

create function public.record_inquiry_activity()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if (new.status, new.priority, new.decision, new.staff_note)
      is distinct from (old.status, old.priority, old.decision, old.staff_note) then
    new.activity := jsonb_build_array(jsonb_build_object(
      'at', now(), 'actor', auth.uid(), 'status', new.status, 'priority', new.priority,
      'decision', new.decision, 'noteEdited', new.staff_note is distinct from old.staff_note
    )) || jsonb_path_query_array(old.activity, '$[0 to 38]');
    if new.revision is not distinct from old.revision then new.revision := gen_random_uuid(); end if;
  end if;
  return new;
end;
$$;
revoke all on function public.record_inquiry_activity() from public, anon, authenticated;
create trigger inquiry_activity before update on public.inquiries
for each row execute function public.record_inquiry_activity();

alter table public.universities
  add column published boolean not null default true,
  add column cover_url varchar(1000),
  add column ranking_label varchar(140),
  add column badge varchar(80);

drop policy "Catalogs are viewable by everyone" on public.universities;
drop policy "Catalogs are editable only by admin" on public.universities;
create policy "Administrators manage universities" on public.universities
for all to authenticated
using ((select role from public.profiles where id = (select auth.uid())) = 'admin')
with check ((select role from public.profiles where id = (select auth.uid())) = 'admin');
create policy "Public universities are visible"
on public.universities for select to anon, authenticated using (published);

-- Use visibility for reversible catalog removal.
revoke delete on public.universities from public, anon, authenticated;

insert into public.universities (id,name,country,city,language,programs,tuition_range,logo_url,cover_url,ranking_label,badge,published)
select id,name,country,city,language,programs,tuition_range,logo_url,cover_url,ranking_label,badge,published from jsonb_populate_recordset(null::public.universities, $seed$
[
  {
    "id": "oxford",
    "name": "Université d'Oxford",
    "country": "Royaume-Uni",
    "city": "Oxford",
    "language": "Anglais",
    "programs": [
      "Humanités",
      "Médecine",
      "Droit & Sciences Politiques"
    ],
    "tuition_range": "À partir de 28 000 £ / an",
    "logo_url": "/assets/oxford.png",
    "cover_url": "/assets/destination-united-kingdom.webp",
    "ranking_label": "QS World Rank #3",
    "badge": "Featured",
    "published": true
  },
  {
    "id": "harvard",
    "name": "Université de Harvard",
    "country": "États-Unis",
    "city": "Cambridge, MA",
    "language": "Anglais",
    "programs": [
      "MBA / Business",
      "Droit",
      "Génie Logiciel & Data Science"
    ],
    "tuition_range": "À partir de 52 000 $ / an",
    "logo_url": "/assets/harvard-logo.png",
    "cover_url": "/assets/why-choose-student-illustration.png",
    "ranking_label": "QS World Rank #4",
    "badge": "Popular",
    "published": true
  },
  {
    "id": "toronto",
    "name": "Université de Toronto",
    "country": "Canada",
    "city": "Toronto",
    "language": "Anglais",
    "programs": [
      "Intelligence Artificielle",
      "Finance",
      "Génie Civil"
    ],
    "tuition_range": "À partir de 38 000 $CAD / an",
    "logo_url": "/assets/toronto.png",
    "cover_url": "/assets/Canada%20university%20campus.webp",
    "ranking_label": "QS World Rank #21",
    "badge": "Recommended",
    "published": true
  },
  {
    "id": "mcgill",
    "name": "Université McGill",
    "country": "Canada",
    "city": "Montréal",
    "language": "Anglais & Français",
    "programs": [
      "Médecine & Neurosciences",
      "Génie Électrique",
      "Architecture"
    ],
    "tuition_range": "À partir de 26 000 $CAD / an",
    "logo_url": "/assets/mcguill.png",
    "cover_url": "/assets/airport.webp",
    "ranking_label": "QS World Rank #30",
    "badge": "Popular",
    "published": true
  },
  {
    "id": "heidelberg",
    "name": "Université de Heidelberg",
    "country": "Allemagne",
    "city": "Heidelberg",
    "language": "Allemand & Anglais",
    "programs": [
      "Physique & Astronomie",
      "Sciences de la Vie",
      "Philosophie"
    ],
    "tuition_range": "Exonéré (Frais d'inscription ~150€/semestre)",
    "logo_url": "/assets/Heidelberg.png",
    "cover_url": "/assets/destination-germany.webp",
    "ranking_label": "QS World Rank #87",
    "badge": "Featured",
    "published": true
  },
  {
    "id": "imperial",
    "name": "Imperial College London",
    "country": "Royaume-Uni",
    "city": "Londres",
    "language": "Anglais",
    "programs": [
      "Génie Aérospatial",
      "Biomédecine",
      "Énergies Renouvelables"
    ],
    "tuition_range": "À partir de 31 000 £ / an",
    "logo_url": "/assets/imperial.png",
    "cover_url": "/assets/destination-united-kingdom.webp",
    "ranking_label": "QS World Rank #6",
    "badge": "Recommended",
    "published": true
  },
  {
    "id": "cambridge",
    "name": "Université de Cambridge",
    "country": "Royaume-Uni",
    "city": "Cambridge",
    "language": "Anglais",
    "programs": [
      "Mathématiques Pures",
      "Littérature Anglaise",
      "Génie Chimique"
    ],
    "tuition_range": "À partir de 30 000 £ / an",
    "logo_url": "/assets/combridge.png",
    "cover_url": "/assets/destination-united-kingdom.webp",
    "ranking_label": "QS World Rank #2",
    "badge": "Featured",
    "published": true
  },
  {
    "id": "unsw",
    "name": "UNSW Sydney",
    "country": "Australie",
    "city": "Sydney",
    "language": "Anglais",
    "programs": [
      "Photovoltaïque & Solaire",
      "Finance Quantitative",
      "Mining Engineering"
    ],
    "tuition_range": "À partir de 41 000 $AUD / an",
    "logo_url": "/assets/UNSW%20Sydney.svg",
    "cover_url": "/assets/destination-australia.webp",
    "ranking_label": "QS World Rank #19",
    "badge": "New",
    "published": true
  }
]
$seed$::jsonb)
on conflict (id) do nothing;

alter table public.inquiries add column study_offer_id text
  check (study_offer_id is null or study_offer_id in ('france','canada','uk','germany','turkey','russia','malaysia'));
grant insert (study_offer_id) on public.inquiries to anon, authenticated;

drop policy "Visitors can submit new inquiries" on public.inquiries;
create policy "Visitors can submit new inquiries" on public.inquiries
for insert to anon, authenticated
with check (status = 'new' and (offer_id is null or exists (
  select 1 from public.travel_packages
  where id = offer_id and status = 'published' and bookable
    and (opens_on is null or opens_on <= timezone('Africa/Algiers', now())::date)
    and (closes_on is null or closes_on >= timezone('Africa/Algiers', now())::date)
)) and (study_offer_id is null or (offer_id is null and service_type = 'study' and exists (
  select 1 from public.website_content w where w.id = 'published'
    and (w.content -> 'studyOffers' -> study_offer_id -> 'accepting') is distinct from 'false'::jsonb
))));
