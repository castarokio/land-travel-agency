create schema if not exists land_travel_private;
grant usage on schema land_travel_private to authenticated;

create function land_travel_private.can_read_profile(profile_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select
    profile_id = (select auth.uid())
    or exists (
      select 1 from public.profiles
      where id = (select auth.uid()) and role in ('admin', 'advisor')
    )
    or exists (
      select 1 from public.client_profiles
      where user_id = (select auth.uid()) and assigned_advisor_id = profile_id
    );
$$;
revoke all on function land_travel_private.can_read_profile(uuid) from public, anon;
grant execute on function land_travel_private.can_read_profile(uuid) to authenticated;

drop policy "Public profiles are viewable by everyone" on public.profiles;
revoke select on public.profiles from public, anon;
create policy "Users read their profile or assigned advisor and staff read profiles"
on public.profiles for select to authenticated
using (land_travel_private.can_read_profile(id));

revoke update on public.client_profiles from public, anon, authenticated;

grant insert (client_id, service_type, title, destination, status, next_deadline_date, next_deadline_label)
on public.applications to authenticated;
create policy "Clients open their own applications"
on public.applications for insert to authenticated
with check (client_id = (select auth.uid()) and status = 'pending_documents');

revoke insert, update, delete on public.documents from public, anon, authenticated;
grant insert (application_id, name, category, status, required_for) on public.documents to authenticated;
grant update (file_url, status, uploaded_at) on public.documents to authenticated;

drop policy "Users can view and edit their own application documents" on public.documents;
create policy "Clients and staff read application documents"
on public.documents for select to authenticated
using (exists (select 1 from public.applications where id = application_id));

create policy "Clients start their own document checklist"
on public.documents for insert to authenticated
with check (
  status in ('missing', 'action_required')
  and exists (
    select 1 from public.applications where id = application_id and client_id = (select auth.uid())
  )
);

create policy "Clients submit their requested documents"
on public.documents for update to authenticated
using (
  status in ('missing', 'action_required')
  and exists (
    select 1 from public.applications where id = application_id and client_id = (select auth.uid())
  )
)
with check (
  status = 'pending_verification' and uploaded_at is not null
  and split_part(file_url, '/', 1) = (select auth.uid())::text
  and exists (
    select 1 from public.applications where id = application_id and client_id = (select auth.uid())
  )
);

create policy "Staff review application documents"
on public.documents for update to authenticated
using ((select role from public.profiles where id = (select auth.uid())) in ('admin', 'advisor'))
with check ((select role from public.profiles where id = (select auth.uid())) in ('admin', 'advisor'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dossiers', 'dossiers', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do update
set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "Clients and staff read dossier files"
on storage.objects for select to authenticated
using (
  bucket_id = 'dossiers' and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (select role from public.profiles where id = (select auth.uid())) in ('admin', 'advisor')
  )
);

create policy "Clients upload to their own dossier folder"
on storage.objects for insert to authenticated
with check (bucket_id = 'dossiers' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy "Users can send and view their own messages" on public.chat_messages;
revoke insert, update, delete on public.chat_messages from public, anon, authenticated;
grant insert (sender_id, recipient_id, message_text, is_read) on public.chat_messages to authenticated;

create policy "Message participants read their conversations"
on public.chat_messages for select to authenticated
using ((select auth.uid()) in (sender_id, recipient_id));

create policy "Clients message their assigned advisor and staff message clients"
on public.chat_messages for insert to authenticated
with check (
  sender_id = (select auth.uid()) and not is_read and (
    (select role from public.profiles where id = (select auth.uid())) in ('admin', 'advisor')
    or exists (
      select 1 from public.client_profiles
      where user_id = (select auth.uid()) and assigned_advisor_id = recipient_id
    )
  )
);

drop policy "Users can manage their own notifications" on public.notifications;
revoke insert, update, delete on public.notifications from public, anon, authenticated;
grant insert (user_id, title, description, link_url, is_read) on public.notifications to authenticated;
grant update (is_read) on public.notifications to authenticated;

create policy "Users read their notifications"
on public.notifications for select to authenticated
using (user_id = (select auth.uid()));

create policy "Users mark their notifications as read"
on public.notifications for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "Users and staff create notifications"
on public.notifications for insert to authenticated
with check (
  user_id = (select auth.uid())
  or (select role from public.profiles where id = (select auth.uid())) in ('admin', 'advisor')
);

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime' and not puballtables)
    and not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'chat_messages'
    )
  then
    alter publication supabase_realtime add table public.chat_messages;
  end if;
end;
$$;
