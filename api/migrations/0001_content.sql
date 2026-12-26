CREATE TABLE company_texts (
  locale TEXT PRIMARY KEY,
  content TEXT NOT NULL
);

CREATE TABLE colors (
  slug TEXT PRIMARY KEY,
  position INTEGER NOT NULL,
  hex TEXT NOT NULL,
  price_idr INTEGER NOT NULL
);
CREATE TABLE color_texts (
  slug TEXT NOT NULL REFERENCES colors (slug) ON DELETE CASCADE,
  locale TEXT NOT NULL,
  name TEXT NOT NULL,
  PRIMARY KEY (slug, locale)
);

CREATE TABLE models (
  slug TEXT PRIMARY KEY,
  position INTEGER NOT NULL,
  body TEXT NOT NULL,
  -- Measurements and performance, the same in every language.
  facts TEXT NOT NULL
);
CREATE TABLE model_texts (
  slug TEXT NOT NULL REFERENCES models (slug) ON DELETE CASCADE,
  locale TEXT NOT NULL,
  name TEXT NOT NULL,
  meaning TEXT NOT NULL,
  tagline TEXT NOT NULL,
  intro TEXT NOT NULL,
  story TEXT NOT NULL,
  PRIMARY KEY (slug, locale)
);
CREATE TABLE variants (
  slug TEXT PRIMARY KEY,
  model TEXT NOT NULL REFERENCES models (slug) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  battery_kwh REAL NOT NULL,
  range_km INTEGER NOT NULL,
  price_idr INTEGER NOT NULL
);
CREATE TABLE variant_texts (
  slug TEXT NOT NULL REFERENCES variants (slug) ON DELETE CASCADE,
  locale TEXT NOT NULL,
  name TEXT NOT NULL,
  PRIMARY KEY (slug, locale)
);

CREATE TABLE dealers (
  slug TEXT PRIMARY KEY,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  phone TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  -- 0 where there is no fast charger.
  fast_charging_kw INTEGER NOT NULL
);

CREATE TABLE articles (
  slug TEXT PRIMARY KEY,
  published_on TEXT NOT NULL,
  minutes INTEGER NOT NULL,
  picture TEXT NOT NULL
);
CREATE TABLE article_texts (
  slug TEXT NOT NULL REFERENCES articles (slug) ON DELETE CASCADE,
  locale TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  alt TEXT NOT NULL,
  body TEXT NOT NULL,
  PRIMARY KEY (slug, locale)
);
