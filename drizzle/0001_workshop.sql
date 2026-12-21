ALTER TABLE appointment_requests ADD COLUMN customer TEXT NOT NULL DEFAULT '';
ALTER TABLE appointment_requests ADD COLUMN model TEXT NOT NULL DEFAULT '';
ALTER TABLE appointment_requests ADD COLUMN model_year TEXT NOT NULL DEFAULT '';
ALTER TABLE appointment_requests ADD COLUMN engine TEXT NOT NULL DEFAULT '';
ALTER TABLE appointment_requests ADD COLUMN preferred_time TEXT NOT NULL DEFAULT '';
ALTER TABLE appointment_requests ADD COLUMN status TEXT NOT NULL DEFAULT 'noua';
ALTER TABLE appointment_requests ADD COLUMN scheduled TEXT NOT NULL DEFAULT '';
ALTER TABLE appointment_requests ADD COLUMN revision INTEGER NOT NULL DEFAULT 0;
CREATE TABLE workshop_profile (
  id INTEGER PRIMARY KEY CHECK(id = 1),
  content TEXT NOT NULL,
  revision INTEGER NOT NULL
);
