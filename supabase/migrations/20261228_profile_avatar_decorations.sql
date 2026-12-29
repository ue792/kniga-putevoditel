alter table public.reader_profiles
  add column if not exists avatar_decoration text not null default '';

alter table public.reader_profiles
  drop constraint if exists reader_profiles_avatar_decoration_check;

alter table public.reader_profiles
  add constraint reader_profiles_avatar_decoration_check
  check (avatar_decoration in ('', 'ornament-topper', 'gift', 'reindeer-antlers', 'santa-hat', 'pink-bow'));
