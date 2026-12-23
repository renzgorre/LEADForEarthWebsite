-- Drop participation fields the report form never collected.
--
-- `community`, `school_population` and `participation_rate` were readable by
-- the API but absent from the form's state shape, so outside of seed data they
-- were always NULL. Enrollment is a property of the school rather than of a
-- single activity, and coordinators do not have it to hand each month.
--
-- Sequencing: this is deliberately separate from the additive migration that
-- preceded it. The previously deployed code selected these columns by name, so
-- dropping them before that code was replaced would have 500'd every report
-- query. Only run this once the matching build is live.
ALTER TABLE "reports" DROP COLUMN "community",
DROP COLUMN "participation_rate",
DROP COLUMN "school_population";
