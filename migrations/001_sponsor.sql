CREATE TABLE IF NOT EXISTS sponsor_settings (
 id integer PRIMARY KEY CHECK(id=1), enabled boolean NOT NULL DEFAULT true,
 device text NOT NULL DEFAULT 'all' CHECK(device IN ('all','mobile','desktop')),
 cap integer NOT NULL DEFAULT 1 CHECK(cap BETWEEN 1 AND 2),
 cooldown integer NOT NULL DEFAULT 30 CHECK(cooldown BETWEEN 1 AND 1440),
 clicks bigint NOT NULL DEFAULT 0
);
INSERT INTO sponsor_settings(id) VALUES(1) ON CONFLICT DO NOTHING;
