-- Run this in your Supabase project SQL Editor

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Clients
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT DEFAULT '',
  company TEXT DEFAULT '',
  color TEXT DEFAULT '#6366f1',
  notes TEXT DEFAULT '',
  logo_url TEXT DEFAULT '',
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Designs
CREATE TABLE IF NOT EXISTS designs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  paid INTEGER DEFAULT 0,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL DEFAULT '',
  thumbnail_url TEXT DEFAULT '',
  design_date TEXT NOT NULL,
  notes TEXT DEFAULT '',
  favorite INTEGER DEFAULT 0,
  price REAL DEFAULT 0,
  platform TEXT DEFAULT '',
  platform_cost REAL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_designs_client_id ON designs(client_id);
CREATE INDEX IF NOT EXISTS idx_designs_date ON designs(design_date);

-- Reports
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  month INTEGER NOT NULL,
  year INTEGER NOT NULL,
  personal_message TEXT DEFAULT '',
  template_color TEXT DEFAULT '#6366f1',
  file_url TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Settings (key-value store)
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Design templates
CREATE TABLE IF NOT EXISTS design_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category TEXT DEFAULT '',
  price REAL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Design tags
CREATE TABLE IF NOT EXISTS design_tags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  design_id UUID NOT NULL REFERENCES designs(id) ON DELETE CASCADE,
  tag TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_design_tags_design_id ON design_tags(design_id);

-- Client notes
CREATE TABLE IF NOT EXISTS client_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_client_notes_client_id ON client_notes(client_id);

-- Monthly goals
CREATE TABLE IF NOT EXISTS monthly_goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  month INTEGER NOT NULL,
  year INTEGER NOT NULL,
  goal REAL DEFAULT 0,
  UNIQUE(month, year)
);

-- Products
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category TEXT DEFAULT '',
  price REAL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Packages
CREATE TABLE IF NOT EXISTS packages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Package items
CREATE TABLE IF NOT EXISTS package_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  package_id UUID NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  category TEXT DEFAULT '',
  quantity INTEGER DEFAULT 1,
  price REAL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_package_items_package_id ON package_items(package_id);

-- Storage buckets (ejecutar solo si no existen)
INSERT INTO storage.buckets (id, name, public) VALUES ('designs', 'designs', true) ON CONFLICT (id) DO UPDATE SET public = true;
INSERT INTO storage.buckets (id, name, public) VALUES ('logos', 'logos', true) ON CONFLICT (id) DO UPDATE SET public = true;
INSERT INTO storage.buckets (id, name, public) VALUES ('company', 'company', true) ON CONFLICT (id) DO UPDATE SET public = true;
INSERT INTO storage.buckets (id, name, public) VALUES ('templates', 'templates', true) ON CONFLICT (id) DO UPDATE SET public = true;

-- ============================================================
-- STORAGE POLICIES FIX
-- ============================================================
-- OPCIÓN A: Deshabilitar RLS en storage.objects (RECOMENDADO para apps desktop)
-- Esto permite que la anon key haga INSERT/UPDATE/DELETE sin policies complejas.
-- Es seguro porque: la app de escritorio usa service_role en main process,
-- y los buckets son públicos (URLs accesibles).
-- Descomenta la siguiente línea:
-- ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;

-- OPCIÓN B: Mantener RLS + Policies correctas (si prefieres RLS habilitado)
-- Descomenta el bloque siguiente SI NO usas la Opción A:
-- DO $$ BEGIN
--   IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_all_designs') THEN
--     CREATE POLICY anon_all_designs ON storage.objects FOR ALL TO anon USING (bucket_id = 'designs') WITH CHECK (bucket_id = 'designs');
--   END IF;
--   IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_all_logos') THEN
--     CREATE POLICY anon_all_logos ON storage.objects FOR ALL TO anon USING (bucket_id = 'logos') WITH CHECK (bucket_id = 'logos');
--   END IF;
--   IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_all_company') THEN
--     CREATE POLICY anon_all_company ON storage.objects FOR ALL TO anon USING (bucket_id = 'company') WITH CHECK (bucket_id = 'company');
--   END IF;
--   IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_all_templates') THEN
--     CREATE POLICY anon_all_templates ON storage.objects FOR ALL TO anon USING (bucket_id = 'templates') WITH CHECK (bucket_id = 'templates');
--   END IF;
-- END $$;

-- Verificación
-- SELECT id, name, public FROM storage.buckets WHERE id IN ('designs', 'logos', 'company', 'templates');
-- SELECT policyname, cmd, roles FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage';
