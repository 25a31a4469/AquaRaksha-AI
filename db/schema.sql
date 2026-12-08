-- AquaRaksha AI PostgreSQL / Supabase Production Schema
-- Included for production persistence deployment; local MVP runs seamlessly with .data/aquaraksha-db.json

CREATE TABLE IF NOT EXISTS farmers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  mobile TEXT UNIQUE NOT NULL,
  village TEXT NOT NULL,
  district_id TEXT NOT NULL,
  preferred_language TEXT NOT NULL DEFAULT 'te',
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS farms (
  id TEXT PRIMARY KEY,
  farmer_id TEXT NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_te TEXT NOT NULL,
  village TEXT NOT NULL,
  district_id TEXT NOT NULL,
  farm_type TEXT NOT NULL CHECK (farm_type IN ('fish', 'shrimp', 'both')),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ponds (
  id TEXT PRIMARY KEY,
  farm_id TEXT NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_te TEXT NOT NULL,
  size_acres NUMERIC(6,2) NOT NULL,
  species TEXT NOT NULL,
  stage TEXT NOT NULL,
  stocking_date DATE NOT NULL,
  has_aerator BOOLEAN NOT NULL DEFAULT TRUE,
  aerator_count INTEGER NOT NULL DEFAULT 0,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS water_readings (
  id TEXT PRIMARY KEY,
  pond_id TEXT NOT NULL REFERENCES ponds(id) ON DELETE CASCADE,
  recorded_at TIMESTAMPTZ NOT NULL,
  dissolved_oxygen_mg_l NUMERIC(5,2) NOT NULL,
  ph NUMERIC(4,2) NOT NULL,
  temperature_c NUMERIC(4,1) NOT NULL,
  salinity_ppt NUMERIC(5,2) NOT NULL,
  tan_mg_l NUMERIC(6,3) NOT NULL,
  nh3_n_mg_l NUMERIC(6,4) NOT NULL,
  transparency_cm INTEGER,
  source TEXT NOT NULL,
  source_label TEXT NOT NULL,
  recorded_by TEXT NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS disease_reports (
  id TEXT PRIMARY KEY,
  pond_id TEXT NOT NULL REFERENCES ponds(id) ON DELETE CASCADE,
  reported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  mortality_level TEXT NOT NULL,
  reduced_feeding BOOLEAN NOT NULL DEFAULT FALSE,
  abnormal_swimming BOOLEAN NOT NULL DEFAULT FALSE,
  visible_symptoms JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS farm_alerts (
  id TEXT PRIMARY KEY,
  farm_id TEXT NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
  pond_id TEXT REFERENCES ponds(id) ON DELETE SET NULL,
  category TEXT NOT NULL,
  severity TEXT NOT NULL,
  title_json JSONB NOT NULL,
  explanation_json JSONB NOT NULL,
  instruction_json JSONB NOT NULL,
  acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
  source TEXT NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
