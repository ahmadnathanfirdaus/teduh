CREATE TABLE test_drives (
  code TEXT PRIMARY KEY,
  received_at TEXT NOT NULL,
  locale TEXT NOT NULL,
  model TEXT NOT NULL,
  dealer TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  -- One car of each model stands at a dealer.
  UNIQUE (dealer, model, date, time)
);

CREATE TABLE offers (
  code TEXT PRIMARY KEY,
  received_at TEXT NOT NULL,
  locale TEXT NOT NULL,
  variant TEXT NOT NULL,
  color TEXT NOT NULL,
  dealer TEXT NOT NULL,
  down_payment_percent INTEGER NOT NULL,
  months INTEGER NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL
);
