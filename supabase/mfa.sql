-- Two-factor sign-in, enforced by the database.
-- Accounts with it on can read and change records only after entering a code.
-- Accounts without it are unaffected. Safe to run more than once.
-- Lost authenticator: Supabase dashboard > SQL Editor, with your own email:
--   delete from auth.mfa_factors
--   where user_id = (select id from auth.users where email = 'you@example.com');

create or replace function public.mfa_satisfied()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt() ->> 'aal') = 'aal2', false)
    or not exists (
      select 1 from auth.mfa_factors
      where user_id = (select auth.uid()) and status = 'verified'
    )
$$;
revoke all on function public.mfa_satisfied() from public, anon;
grant execute on function public.mfa_satisfied() to authenticated;

do $$
declare t text;
begin
  foreach t in array array['clients', 'wines', 'sales', 'sale_items', 'payments', 'documents'] loop
    continue when to_regclass('public.' || t) is null;
    execute format('drop policy if exists "Two-factor" on public.%I', t);
    execute format(
      'create policy "Two-factor" on public.%I as restrictive for all to authenticated using ((select public.mfa_satisfied())) with check ((select public.mfa_satisfied()))',
      t);
  end loop;
end $$;

drop policy if exists "Two-factor files" on storage.objects;
create policy "Two-factor files" on storage.objects as restrictive for all to authenticated
  using ((select public.mfa_satisfied()))
  with check ((select public.mfa_satisfied()));
