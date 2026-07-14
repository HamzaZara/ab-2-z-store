-- Google OAuth profile fields + ensure chat insert for guests

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      split_part(new.email, '@', 1)
    ),
    coalesce(new.raw_user_meta_data->>'role', 'customer'),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture', null)
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(public.profiles.full_name, excluded.full_name),
    avatar_url = coalesce(public.profiles.avatar_url, excluded.avatar_url);

  insert into public.wishlists (user_id) values (new.id) on conflict (user_id) do nothing;
  insert into public.carts (user_id) values (new.id) on conflict (user_id) do nothing;
  insert into public.customers (profile_id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', '')
  )
  on conflict (profile_id) do nothing;
  return new;
end;
$$;

-- Guests may insert/select messages for their conversation_id
drop policy if exists "Chat insert" on public.chat_messages;
create policy "Chat insert" on public.chat_messages
  for insert with check (true);

drop policy if exists "Chat read" on public.chat_messages;
drop policy if exists "Chat read own or staff" on public.chat_messages;
create policy "Chat read" on public.chat_messages
  for select using (
    public.is_staff()
    or sender_id = auth.uid()
    or sender_id is null
    or conversation_id like 'guest-%'
    or conversation_id = concat('user-', auth.uid()::text)
  );
