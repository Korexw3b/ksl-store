-- Security advisor fixes: pin the trigger function's search_path and make the
-- signup trigger function uncallable through the API (it only runs as a trigger).
alter function public.touch_updated_at() set search_path = public;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
