-- Keep roles managed by trusted database operations. Existing clients can still edit their name.
revoke insert, update, delete on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (name) on public.profiles to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    service_name text := new.raw_user_meta_data ->> 'selectedService';
begin
    insert into public.profiles (id, email, name, role)
    values (
        new.id, new.email,
        left(coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'fullName', 'Nouveau Client'), 255),
        'client'
    );

    insert into public.client_profiles (user_id, selected_service, dossier_number)
    values (
        new.id,
        case when service_name in ('study', 'tourism', 'omra') then service_name else 'study' end,
        'LT-' || upper(replace(new.id::text, '-', ''))
    );
    return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

-- Retire the account supplied by the original seed so new installations start without a shared admin account.
update public.profiles
set role = 'client'
where id = 'd0000000-0000-0000-0000-000000000001'
  and email = 'admin@landtravel.com';

update auth.users
set banned_until = 'infinity'
where id = 'd0000000-0000-0000-0000-000000000001'
  and email = 'admin@landtravel.com';

-- Explicit grants for the Data API on new Supabase projects. Existing RLS policies govern rows.
grant select on public.universities, public.travel_packages to anon, authenticated;
grant insert, update, delete on public.universities to authenticated;
grant select, update on public.client_profiles to authenticated;
grant select on public.applications, public.documents, public.chat_messages, public.notifications to authenticated;
grant select on public.inquiries to authenticated;
grant insert on public.inquiries to anon, authenticated;
grant update (status) on public.inquiries to authenticated;

create policy "Staff change inquiry status"
on public.inquiries for update to authenticated
using ((select role from public.profiles where id = (select auth.uid())) in ('admin', 'advisor'))
with check ((select role from public.profiles where id = (select auth.uid())) in ('admin', 'advisor'));

alter table public.travel_packages
    add column description text,
    add column price_label varchar(160),
    add column category varchar(80),
    add column hotel_makkah varchar(255),
    add column hotel_madinah varchar(255),
    add column status text not null default 'published' check (status in ('draft', 'published', 'archived')),
    add column display_order integer not null default 100 check (display_order between 0 and 9999),
    add column revision uuid not null default gen_random_uuid();

create index travel_packages_status_order_idx on public.travel_packages (status, display_order, id);

drop policy "Packages are viewable by everyone" on public.travel_packages;
drop policy "Packages are editable only by admin" on public.travel_packages;
revoke all on public.travel_packages from public, anon, authenticated;
grant select on public.travel_packages to anon, authenticated;
grant insert on public.travel_packages to authenticated;
grant update (title, type, status, description, duration, base_price, price_label, image_url, category,
    highlights, inclusions, hotel_makkah, hotel_madinah, display_order, revision)
    on public.travel_packages to authenticated;

create policy "Public reads published offers"
on public.travel_packages for select to anon, authenticated using (status = 'published');

create policy "Administrators read all offers"
on public.travel_packages for select to authenticated
using ((select role from public.profiles where id = (select auth.uid())) = 'admin');

create policy "Administrators create offers"
on public.travel_packages for insert to authenticated
with check ((select role from public.profiles where id = (select auth.uid())) = 'admin');

create policy "Administrators edit offers"
on public.travel_packages for update to authenticated
using ((select role from public.profiles where id = (select auth.uid())) = 'admin')
with check ((select role from public.profiles where id = (select auth.uid())) = 'admin');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('assets', 'assets', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "Admin Insert Access for Assets" on storage.objects;
drop policy if exists "Admin Update Access for Assets" on storage.objects;
drop policy if exists "Admin Delete Access for Assets" on storage.objects;

create policy "Administrators upload catalog images"
on storage.objects for insert to authenticated
with check (
    bucket_id = 'assets'
    and (storage.foldername(name))[1] = 'catalog'
    and (select role from public.profiles where id = (select auth.uid())) = 'admin'
);

-- Preserve the existing published catalog as editable records.
insert into public.travel_packages (id,title,type,description,duration,base_price,price_label,image_url,category,highlights,inclusions,hotel_makkah,hotel_madinah,status,display_order)
select id,title,type,description,duration,base_price,price_label,image_url,category,highlights,inclusions,hotel_makkah,hotel_madinah,status,display_order
from jsonb_populate_recordset(null::public.travel_packages, $offers$
[
  {
    "id": "desert-sunset",
    "type": "local",
    "title": "Magie du Sahara & Nuit Étoilée à Djanet",
    "description": "Une immersion complète dans le canyon de la Tassili n'Ajjer à Djanet. Randonnée au milieu des aiguilles de pierre, bivouac sous la voûte étoilée et thé traditionnel au coin du feu.",
    "duration": "5 Jours / 4 Nuits",
    "image_url": "/assets/tourism-djanet-cover.webp",
    "price_label": "à partir de 320 € / 45 000 DA",
    "category": "Local",
    "base_price": null,
    "highlights": [
      "Vols domestiques Alger - Djanet inclus",
      "Hébergement en camp nomade de luxe sous tente",
      "Pension complète (cuisine locale saharienne préparée sur place)",
      "Guide saharien touareg francophone dédié",
      "Visite guidée des gravures rupestres mythiques (La vache qui pleure)"
    ],
    "inclusions": [
      "Billet d'avion national A/R",
      "Logistique de bivouac & matériel",
      "Tous les repas et boissons",
      "Assistance locale Touareg"
    ],
    "hotel_makkah": null,
    "hotel_madinah": null,
    "status": "published",
    "display_order": 10
  },
  {
    "id": "casbah-culture",
    "type": "local",
    "title": "Histoire d'Alger la Blanche & Ruines de Tipaza",
    "description": "Explorez la Casbah d'Alger, classée à l'UNESCO, ses ruelles chargées d'histoire, puis visitez le tombeau de la Chrétienne et les magnifiques ruines romaines de Tipaza en bord de mer.",
    "duration": "3 Jours / 2 Nuits",
    "image_url": "/assets/tourism-casbah.webp",
    "price_label": "à partir de 130 € / 18 000 DA",
    "category": "Local",
    "base_price": null,
    "highlights": [
      "Visite guidée privée de la Casbah d'Alger",
      "Nuitées dans un hôtel de charme au centre-ville d'Alger",
      "Excursion guidée d'une journée complète aux ruines de Tipaza",
      "Déjeuner traditionnel de poissons frais au port de Tipaza",
      "Transferts aéroport - hôtel privatifs inclus"
    ],
    "inclusions": [
      "Hébergement 2 nuits avec petit-déjeuner",
      "Guide conférencier certifié",
      "Transport en berline climatisée",
      "Déjeuners traditionnels"
    ],
    "hotel_makkah": null,
    "hotel_madinah": null,
    "status": "published",
    "display_order": 20
  },
  {
    "id": "coastal-resort",
    "type": "local",
    "title": "Échappée Côtière & Saveurs d'Oran la Radieuse",
    "description": "Découvrez le fort Santa Cruz surplombant la magnifique baie d'Oran, flânez sur le front de mer et profitez d'instants de détente sur les plages de sable fin des Andalouses.",
    "duration": "3 Jours / 2 Nuits",
    "image_url": "/assets/tourism-oran.webp",
    "price_label": "à partir de 180 € / 25 000 DA",
    "category": "Local",
    "base_price": null,
    "highlights": [
      "Hôtel 4* en front de mer avec piscine",
      "Visite guidée du fort Santa Cruz et de la chapelle de la Vierge",
      "Découverte du centre historique d'Oran et de la place d'Armes",
      "Dîner gastronomique de fruits de mer inclus",
      "Transferts aéroport d'Oran - hôtel inclus"
    ],
    "inclusions": [
      "Hôtel 4* + Petit-déjeuner",
      "Visites guidées et frais d'accès",
      "Transferts aéroport A/R",
      "Dîner de fruits de mer"
    ],
    "hotel_makkah": null,
    "hotel_madinah": null,
    "status": "published",
    "display_order": 30
  },
  {
    "id": "mountain-hike",
    "type": "local",
    "title": "Trekking au Djurdjura & Villages de Kabylie",
    "description": "Une randonnée vivifiante au cœur du parc national du Djurdjura à Tikjda. Parcourez les forêts de cèdres, découvrez la flore sauvage de Kabylie et séjournez dans un gîte chaleureux.",
    "duration": "4 Jours / 3 Nuits",
    "image_url": "/assets/tourism-djurdjura.webp",
    "price_label": "à partir de 160 € / 22 000 DA",
    "category": "Local",
    "base_price": null,
    "highlights": [
      "Guide de moyenne montagne professionnel certifié",
      "Hébergement en chalet de montagne chaleureux à Tikjda",
      "Pension complète (repas montagnards traditionnels kabyles)",
      "Randonnées pédestres quotidiennes adaptées au niveau du groupe",
      "Découverte de l'artisanat local de poterie et bijoux traditionnels"
    ],
    "inclusions": [
      "Hébergement en chalet typique",
      "Pension complète",
      "Accompagnateur certifié",
      "Assistance 24h/24"
    ],
    "hotel_makkah": null,
    "hotel_madinah": null,
    "status": "published",
    "display_order": 40
  },
  {
    "id": "maldives-beach",
    "type": "international",
    "title": "Paradis Tropical aux Maldives",
    "description": "Séjournez dans une luxueuse villa sur pilotis entourée d'eaux turquoise et de plages de sable blanc. Une parenthèse de détente absolue sous les tropiques.",
    "duration": "8 Jours / 7 Nuits",
    "image_url": "/assets/intl-maldives-resort.webp",
    "price_label": "à partir de 1 890 €",
    "category": "Tropical",
    "base_price": null,
    "highlights": [
      "Vols internationaux inclus",
      "Villa sur pilotis avec piscine privée",
      "Formule tout inclus (All-Inclusive)",
      "Transferts en hydravion ou speedboat",
      "Activités de snorkeling guidées"
    ],
    "inclusions": [
      "Billet d'avion A/R",
      "Hébergement 5*",
      "Tous les repas & boissons",
      "Assurance voyage standard"
    ],
    "hotel_makkah": null,
    "hotel_madinah": null,
    "status": "published",
    "display_order": 10
  },
  {
    "id": "tokyo-lights",
    "type": "international",
    "title": "Lumières & Traditions du Japon",
    "description": "Découvrez le contraste saisissant entre le Tokyo moderne illuminé de néons et les temples paisibles de Kyoto. Une aventure inoubliable au pays du Soleil-Levant.",
    "duration": "10 Jours / 9 Nuits",
    "image_url": "/assets/intl-tokyo-streets.webp",
    "price_label": "à partir de 2 150 €",
    "category": "Asia",
    "base_price": null,
    "highlights": [
      "Hôtels 4* idéalement situés",
      "Pass trains JR de 7 jours inclus",
      "Visites guidées privées (Tokyo & Kyoto)",
      "Expérience de cérémonie de thé traditionnelle",
      "Assistance 24h/24 francophone"
    ],
    "inclusions": [
      "Billet d'avion A/R",
      "Hébergement & transferts",
      "Train à grande vitesse (Shinkansen)",
      "Guide local multilingue"
    ],
    "hotel_makkah": null,
    "hotel_madinah": null,
    "status": "published",
    "display_order": 20
  },
  {
    "id": "swiss-alps",
    "type": "international",
    "title": "Évasion Alpine en Suisse",
    "description": "Respirez le grand air des Alpes dans un chalet en bois niché face aux montagnes enneigées. Voyagez à bord de trains panoramiques d'exception.",
    "duration": "7 Jours / 6 Nuits",
    "image_url": "/assets/intl-swiss-alps.webp",
    "price_label": "à partir de 1 250 €",
    "category": "Europe",
    "base_price": null,
    "highlights": [
      "Hébergement en chalet typique de montagne",
      "Pass de transport ferroviaire illimité",
      "Accès aux téléphériques et pistes",
      "Randonnées guidées en été ou ski en hiver",
      "Fondue traditionnelle offerte"
    ],
    "inclusions": [
      "Vols ou trains régionaux",
      "Hébergement premium",
      "Swiss Travel Pass",
      "Dîner gastronomique"
    ],
    "hotel_makkah": null,
    "hotel_madinah": null,
    "status": "published",
    "display_order": 30
  },
  {
    "id": "safari-wildlife",
    "type": "international",
    "title": "Grand Safari au Serengeti",
    "description": "Vivez le spectacle de la faune sauvage en Tanzanie. Observez les 'Big Five' (lions, éléphants, léopards, rhinocéros, buffles) lors de safaris quotidiens en 4x4.",
    "duration": "7 Jours / 6 Nuits",
    "image_url": "/assets/intl-safari-wildlife.webp",
    "price_label": "à partir de 2 450 €",
    "category": "Adventure",
    "base_price": null,
    "highlights": [
      "Hébergement en lodge de luxe et tentes safari",
      "Chauffeur-guide francophone certifié",
      "Safaris en 4x4 à toit ouvrant",
      "Entrées des parcs nationaux incluses",
      "Pension complète pendant le safari"
    ],
    "inclusions": [
      "Vols A/R tanzaniens",
      "Pension complète en safari",
      "Assistance 24/7",
      "Assurance évacuation médicale"
    ],
    "hotel_makkah": null,
    "hotel_madinah": null,
    "status": "published",
    "display_order": 40
  },
  {
    "id": "rome-colosseum",
    "type": "international",
    "title": "Rome Historique & Saveurs d'Italie",
    "description": "Parcourez la Ville Éternelle, du Colisée à la Basilique Saint-Pierre, et savourez la légendaire gastronomie italienne à travers nos cours de cuisine privés.",
    "duration": "5 Jours / 4 Nuits",
    "image_url": "/assets/intl-rome-colosseum.webp",
    "price_label": "à partir de 690 €",
    "category": "Europe",
    "base_price": null,
    "highlights": [
      "Boutique-hôtel de charme au centre-ville",
      "Billets coupe-file pour le Vatican et Colisée",
      "Cours privé de fabrication de pâtes & pizza",
      "Guide historique francophone",
      "Transferts aéroport privés"
    ],
    "inclusions": [
      "Billet d'avion A/R",
      "Hôtel + petit-déjeuner",
      "Activités et entrées",
      "Carte de transports locaux"
    ],
    "hotel_makkah": null,
    "hotel_madinah": null,
    "status": "published",
    "display_order": 50
  },
  {
    "id": "istanbul-bosphorus",
    "type": "international",
    "title": "Magie d'Istanbul & Vol en Cappadoce",
    "description": "Explorez la métropole à cheval sur deux continents. Naviguez sur le Bosphore et envolez-vous en montgolfière au-dessus des cheminées de fées en Cappadoce.",
    "duration": "7 Jours / 6 Nuits",
    "image_url": "/assets/intl-istanbul-bosphorus.webp",
    "price_label": "à partir de 950 €",
    "category": "Europe",
    "base_price": null,
    "highlights": [
      "Vols intérieurs Istanbul-Cappadoce inclus",
      "Hôtel troglodytique de luxe (Cappadoce)",
      "Croisière privée sur le Bosphore au coucher du soleil",
      "Visite guidée de la Mosquée Bleue & Sainte-Sophie",
      "Vol en montgolfière au lever du soleil"
    ],
    "inclusions": [
      "Tous les vols (internationaux & internes)",
      "Hôtels 4* / 5*",
      "Petit-déjeuner inclus",
      "Guide professionnel francophone"
    ],
    "hotel_makkah": null,
    "hotel_madinah": null,
    "status": "published",
    "display_order": 60
  },
  {
    "id": "confort",
    "type": "omra",
    "title": "Formule Omra Confort",
    "description": null,
    "duration": "14 Jours (7 Makkah / 7 Madinah)",
    "image_url": "/assets/collage-omra.jpg",
    "price_label": "1 290 € - 1 590 € / 180 000 DA - 220 000 DA",
    "category": null,
    "base_price": null,
    "highlights": [],
    "inclusions": [
      "Billet d'avion A/R (compagnie régulière)",
      "Obtention du visa Omra inclus",
      "Navette bus gratuite de l'hôtel vers le Haram 24h/24",
      "Transferts internes en bus de tourisme climatisé",
      "Accompagnateur religieux francophone durant le voyage",
      "Visites guidées historiques (Ziyarat) à Makkah & Madinah"
    ],
    "hotel_makkah": "Luluat Al-Bait 4* (ou similaire) - 900m avec navette H24",
    "hotel_madinah": "Al-Eiman Nour 4* (ou similaire) - 250m de la mosquée",
    "status": "published",
    "display_order": 10
  },
  {
    "id": "prestige",
    "type": "omra",
    "title": "Formule Omra Prestige VIP",
    "description": null,
    "duration": "14 Jours (7 Makkah / 7 Madinah)",
    "image_url": "/assets/hotel%20near%20Kaaba.webp",
    "price_label": "2 190 € - 2 690 € / 300 000 DA - 370 000 DA",
    "category": null,
    "base_price": null,
    "highlights": [],
    "inclusions": [
      "Billet d'avion A/R (Vol direct sur vol régulier)",
      "Visa Omra express avec assurance médicale complète",
      "Hôtels 5 étoiles situés à quelques mètres du Haram",
      "Petit-déjeuner buffet international haut de gamme inclus",
      "Transferts VIP privatifs en voiture de luxe (GMC)",
      "Accompagnement personnalisé H24 & Ziyarat privatives"
    ],
    "hotel_makkah": "Swissôtel Al Maqam 5* (ou similaire) - Direct sur la cour du Haram",
    "hotel_madinah": "Pullman Zamzam Madina 5* (ou similaire) - Face à la cour du Haram",
    "status": "published",
    "display_order": 20
  },
  {
    "id": "sur-mesure",
    "type": "omra",
    "title": "Formule Omra Sur Mesure / Famille",
    "description": null,
    "duration": "À la carte (selon vos préférences)",
    "image_url": "/assets/Kaaba%20pilgrims%20umrah.webp",
    "price_label": "Sur devis personnalisé",
    "category": null,
    "base_price": null,
    "highlights": [],
    "inclusions": [
      "Choix libre de la date de départ et de retour",
      "Combinaison personnalisée vols et nuits d'hôtels",
      "Chambres familiales communicantes ou suites spacieuses",
      "Hébergements adaptés pour personnes âgées ou enfants",
      "Possibilité de prolonger le séjour (ex. Dubaï ou Istanbul)",
      "Flexibilité totale sur les excursions de visites religieuses"
    ],
    "hotel_makkah": "Hôtels de votre choix (3*, 4* ou 5*)",
    "hotel_madinah": "Hôtels de votre choix (3*, 4* ou 5*)",
    "status": "published",
    "display_order": 30
  }
]
$offers$::jsonb)
on conflict (id) do nothing;

alter table public.inquiries add column offer_id varchar(100) references public.travel_packages(id) on delete set null;
create index inquiries_offer_id_idx on public.inquiries (offer_id) where offer_id is not null;

drop policy "Anyone can submit inquiries" on public.inquiries;
create policy "Visitors can submit new inquiries"
on public.inquiries for insert to anon, authenticated
with check (status = 'new' and (offer_id is null or exists (
    select 1 from public.travel_packages where id = offer_id and status = 'published'
)));
