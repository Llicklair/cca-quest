-- Los clips de CCA Quest en Supabase Storage: un bucket público, solo para MP4 de hasta 50 MB.
-- Se pega una vez en el SQL Editor del proyecto. Se puede volver a ejecutar sin romper nada.
--
-- Público quiere decir que cualquiera con la dirección de un clip puede verlo, y no hace falta más. No lleva
-- políticas a propósito: así nadie puede subir, borrar ni listar con la clave pública. Los sube
-- videos/upload.mjs con una clave secreta, que nunca va en el repo ni en la app.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', true, 52428800, array['video/mp4'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
