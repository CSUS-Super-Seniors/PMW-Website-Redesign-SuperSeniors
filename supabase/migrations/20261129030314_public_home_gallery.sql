-- Public copies have their own path. Never send a private job-media path to Home.
-- I4 sets gallery_storage_path after copying the file, then sets in_gallery.
alter table public.job_media
  add column gallery_storage_path text,
  add column gallery_published_at timestamptz,
  add column gallery_caption text,
  add constraint job_media_gallery_caption_check check (
    gallery_caption is null or (
      gallery_caption ~ '\S' and char_length(btrim(gallery_caption)) between 1 and 200
    )
  ),
  add constraint job_media_gallery_path_check check (
    gallery_storage_path is null
    or gallery_storage_path ~ (
      '^media/' || id::text || case when kind = 'photo'
        then '\.(jpg|jpeg|png|webp|avif)$'
        else '\.(mp4|mov|webm)$' end
    )
  );

comment on column public.job_media.gallery_storage_path is
  'Public gallery bucket key: media/<media UUID>.<extension>. Set only after the public copy succeeds. Private storage_path remains unchanged.';

comment on column public.job_media.gallery_caption is
  'Owner-approved public furniture/work description, up to 200 characters. Never copy private job notes, customer names, street addresses or job numbers.';

-- The older gallery policy still permits published rows through the REST API.
-- Close its private-original column grant as well as keeping it out of Home's RPC.
-- Public Gallery (SSPMW-204) must use public-copy metadata through a server endpoint.
revoke select (storage_path) on public.job_media from anon;

-- Re-publishing an item makes it recent again. Ordinary edits do not change its date.
create function private.stamp_gallery_publication()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.in_gallery then
    if tg_op = 'INSERT' then
      new.gallery_published_at := statement_timestamp();
    elsif not old.in_gallery
       or new.gallery_storage_path is distinct from old.gallery_storage_path then
      new.gallery_published_at := statement_timestamp();
    else
      new.gallery_published_at := old.gallery_published_at;
    end if;
  else
    new.gallery_published_at := null;
  end if;
  return new;
end;
$$;

create trigger stamp_gallery_publication
before insert or update on public.job_media
for each row execute function private.stamp_gallery_publication();

-- Legacy flags without a public copy stay hidden. I4 can supply a path later.
-- job_id and the new metadata remain server-only. The server groups by job without
-- returning that identifier. Its shared HOME_RECENT_WORK_LIMIT supplies p_limit.
create function public.recent_gallery_work(p_limit integer)
returns table (id uuid, before_path text, after_path text, caption text)
language sql
stable
security invoker
set search_path = ''
as $$
  with published_photos as (
    select distinct on (m.job_id, m.stage)
      m.id, m.job_id, m.stage, m.gallery_storage_path, m.gallery_published_at,
      nullif(btrim(m.gallery_caption), '') as public_caption
    from public.job_media m
    where m.in_gallery
      and m.kind = 'photo'
      and m.gallery_storage_path is not null
      and m.gallery_published_at is not null
    order by m.job_id, m.stage, m.gallery_published_at desc, m.id desc
  )
  select
    (array_agg(m.id order by m.gallery_published_at desc, m.id desc))[1],
    (array_agg(m.gallery_storage_path order by m.gallery_published_at desc, m.id desc)
      filter (where m.stage = 'before'))[1],
    (array_agg(m.gallery_storage_path order by m.gallery_published_at desc, m.id desc)
      filter (where m.stage = 'after'))[1],
    (array_agg(m.public_caption order by m.gallery_published_at desc, m.id desc)
      filter (where m.public_caption is not null))[1]
  from published_photos m
  group by m.job_id
  order by max(m.gallery_published_at) desc,
    (array_agg(m.id order by m.gallery_published_at desc, m.id desc))[1] desc
  limit greatest(p_limit, 0);
$$;

revoke all on function public.recent_gallery_work(integer) from public, anon, authenticated;
grant execute on function public.recent_gallery_work(integer) to service_role;

create index job_media_gallery_publication_idx
  on public.job_media (gallery_published_at desc, id desc)
  where in_gallery and kind = 'photo' and gallery_storage_path is not null;
