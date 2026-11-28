-- ERD v2 (revisi 2). Every CHECK below is copied from docs/ERD-v2.md;
-- the app validates the same rules first, these are the last line of defence.

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ── admin_users ──────────────────────────────────────────────
CREATE TABLE admin_users (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         varchar(254) NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash varchar(255) NOT NULL,
  last_login_at timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- ── media ────────────────────────────────────────────────────
CREATE TABLE media (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  storage_key varchar(255) NOT NULL UNIQUE,
  mime_type   varchar(40) NOT NULL
              CHECK (mime_type IN ('image/jpeg','image/png','image/webp','application/pdf')),
  size_bytes  int NOT NULL CHECK (
                (mime_type = 'application/pdf' AND size_bytes BETWEEN 1 AND 5242880)
                OR (mime_type <> 'application/pdf' AND size_bytes BETWEEN 1 AND 2097152)),
  width       int CHECK (width > 0),
  height      int CHECK (height > 0),
  alt_text    varchar(200)
              CHECK (mime_type = 'application/pdf' OR length(trim(coalesce(alt_text, ''))) > 0),
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- ── site_settings (singleton) ────────────────────────────────
CREATE TABLE site_settings (
  id               smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  site_title       varchar(70)  NOT NULL,
  meta_description varchar(160) NOT NULL,
  hero_portrait_id bigint REFERENCES media(id) ON DELETE RESTRICT,
  og_image_id      bigint REFERENCES media(id) ON DELETE RESTRICT,
  cv_media_id      bigint REFERENCES media(id) ON DELETE RESTRICT,
  logo_text        varchar(60)  NOT NULL,
  contact_email    varchar(254) NOT NULL,
  contact_phone    varchar(16)  CHECK (contact_phone ~ '^\+[1-9][0-9]{7,14}$'),
  copyright_text   varchar(120) NOT NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

-- ── sections (text-only JSONB, validated by zod) ─────────────
CREATE TABLE sections (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  key          varchar(40) NOT NULL UNIQUE CHECK (key IN (
                 'navbar','hero','about','services_intro','certificates_intro',
                 'experience_intro','portfolio_intro','contact_cta','footer')),
  content      jsonb NOT NULL CHECK (jsonb_typeof(content) = 'object'),
  is_published boolean NOT NULL DEFAULT true,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

-- ── experiences ──────────────────────────────────────────────
CREATE TABLE experiences (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  role         varchar(120) NOT NULL,
  organization varchar(120) NOT NULL,
  start_date   date CHECK (is_published = false OR start_date IS NOT NULL),
  end_date     date CHECK (end_date IS NULL OR end_date >= start_date),
  description  text NOT NULL,
  photo_id     bigint REFERENCES media(id) ON DELETE RESTRICT,
  is_published boolean NOT NULL DEFAULT false,
  sort_order   int NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

-- ── services ─────────────────────────────────────────────────
CREATE TABLE services (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  number_label  varchar(4)  NOT NULL,
  title         varchar(60) NOT NULL,
  body          text NOT NULL CHECK (length(body) <= 400),
  experience_id bigint REFERENCES experiences(id) ON DELETE SET NULL,
  is_published  boolean NOT NULL DEFAULT false,
  sort_order    int NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- ── certificates ─────────────────────────────────────────────
CREATE TABLE certificates (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title          varchar(120) NOT NULL,
  issuer         varchar(120) NOT NULL,
  year           smallint CHECK (year BETWEEN 2000 AND 2100),
  image_id       bigint REFERENCES media(id) ON DELETE RESTRICT,
  credential_url text CHECK (credential_url ~ '^https://'),
  is_published   boolean NOT NULL DEFAULT false,
  sort_order     int NOT NULL DEFAULT 0,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  CHECK (is_published = false OR image_id IS NOT NULL)
);

-- ── projects + categories (N:M) ──────────────────────────────
CREATE TABLE projects (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title        varchar(120) NOT NULL,
  slug         varchar(140) NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  summary      text,
  mockup_id    bigint REFERENCES media(id) ON DELETE RESTRICT,
  live_url     text CHECK (live_url ~ '^https://'),
  repo_url     text CHECK (repo_url ~ '^https://'),
  figma_url    text CHECK (figma_url ~ '^https://'),
  is_published boolean NOT NULL DEFAULT false,
  sort_order   int NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CHECK (is_published = false OR COALESCE(live_url, repo_url, figma_url) IS NOT NULL)
);

CREATE TABLE categories (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       varchar(40) NOT NULL UNIQUE,
  slug       varchar(40) NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE project_categories (
  project_id  bigint NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  category_id bigint NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  PRIMARY KEY (project_id, category_id)
);
CREATE INDEX project_categories_category_id_idx ON project_categories (category_id);

-- ── marquee_items, social_links ──────────────────────────────
CREATE TABLE marquee_items (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  label        varchar(40) NOT NULL,
  is_published boolean NOT NULL DEFAULT false,
  sort_order   int NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE social_links (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  platform     varchar(20) NOT NULL
               CHECK (platform IN ('linkedin','github','instagram','behance','dribbble','other')),
  url          text NOT NULL CHECK (url ~ '^https://'),
  label        varchar(40) NOT NULL,
  is_published boolean NOT NULL DEFAULT false,
  sort_order   int NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

-- ── content_audit_log (FR-28, append-only) ───────────────────
CREATE TABLE content_audit_log (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  admin_id   bigint NOT NULL REFERENCES admin_users(id) ON DELETE RESTRICT,
  entity     varchar(40) NOT NULL CHECK (entity IN (
               'site_settings','sections','media','services','certificates',
               'experiences','projects','categories','marquee_items','social_links')),
  entity_id  bigint CHECK (action = 'reorder' OR entity_id IS NOT NULL),
  action     varchar(10) NOT NULL CHECK (action IN ('create','update','delete','reorder')),
  changed_at timestamptz NOT NULL DEFAULT now()
);

-- ── sessions (connect-pg-simple schema, FR-31) ───────────────
CREATE TABLE sessions (
  sid    varchar NOT NULL COLLATE "default" PRIMARY KEY,
  sess   json NOT NULL,
  expire timestamp(6) NOT NULL
);
CREATE INDEX "IDX_session_expire" ON sessions (expire);

-- ── contact_click_events (FR-30) ─────────────────────────────
CREATE TABLE contact_click_events (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  channel    varchar(20) NOT NULL CHECK (channel IN (
               'email','whatsapp','linkedin','github','instagram','behance',
               'dribbble','form_submit','other')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX contact_click_events_created_at_idx ON contact_click_events (created_at);

-- ── updated_at triggers ──────────────────────────────────────
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['admin_users','site_settings','sections','experiences','services',
                           'certificates','projects','categories','marquee_items','social_links']
  LOOP
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
                   t || '_set_updated_at', t);
  END LOOP;
END $$;
