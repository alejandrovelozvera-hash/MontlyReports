-- Supabase Storage Policies Fix
-- Ejecuta esto en el SQL Editor de Supabase DESPUÉS de ejecutar schema.sql
-- Esto deshabilita RLS en storage.objects para permitir subidas con anon key
-- O crea policies completas si prefieres mantener RLS habilitado

-- ============================================================
-- OPCIÓN A: Deshabilitar RLS en storage (MÁS SIMPLE, RECOMENDADO)
-- ============================================================
-- Esto permite que anon key haga INSERT/UPDATE/DELETE en storage.objects
-- sin necesidad de policies complejas. Seguro porque:
-- - Solo tu app tiene las claves
-- - Los buckets ya son públicos (URLs accesibles)
-- - El main process usa service_role para operaciones críticas

ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;

-- Verifica que los buckets sean públicos
UPDATE storage.buckets SET public = true WHERE id IN ('designs', 'logos', 'company', 'templates');

-- ============================================================
-- OPCIÓN B: Mantener RLS habilitado + Policies completas (MÁS SEGURO)
-- ============================================================
-- Descomenta y ejecuta si prefieres RLS habilitado

-- ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Policies para bucket 'designs'
-- DROP POLICY IF EXISTS anon_all_designs ON storage.objects;
-- CREATE POLICY anon_all_designs ON storage.objects FOR ALL TO anon USING (bucket_id = 'designs') WITH CHECK (bucket_id = 'designs');

-- Policies para bucket 'logos'
-- DROP POLICY IF EXISTS anon_all_logos ON storage.objects;
-- CREATE POLICY anon_all_logos ON storage.objects FOR ALL TO anon USING (bucket_id = 'logos') WITH CHECK (bucket_id = 'logos');

-- Policies para bucket 'company'
-- DROP POLICY IF EXISTS anon_all_company ON storage.objects;
-- CREATE POLICY anon_all_company ON storage.objects FOR ALL TO anon USING (bucket_id = 'company') WITH CHECK (bucket_id = 'company');

-- Policies para bucket 'templates'
-- DROP POLICY IF EXISTS anon_all_templates ON storage.objects;
-- CREATE POLICY anon_all_templates ON storage.objects FOR ALL TO anon USING (bucket_id = 'templates') WITH CHECK (bucket_id = 'templates');

-- Verifica que los buckets sean públicos
-- UPDATE storage.buckets SET public = true WHERE id IN ('designs', 'logos', 'company', 'templates');

-- ============================================================
-- VERIFICACIÓN
-- ============================================================
-- Ejecuta esto para verificar que todo está correcto:
-- SELECT id, name, public FROM storage.buckets WHERE id IN ('designs', 'logos', 'company', 'templates');
-- SELECT policyname, cmd, roles FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage';