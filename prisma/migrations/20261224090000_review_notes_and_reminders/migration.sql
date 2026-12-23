-- Only adds things, so it is safe to run while the previous build is still live.
-- It must run before the build that uses it goes live.
ALTER TABLE "reports" ADD COLUMN "review_note" TEXT;

CREATE TABLE "reminder_opt_outs" (
    "email" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reminder_opt_outs_pkey" PRIMARY KEY ("email")
);

CREATE TABLE "reminder_log" (
    "key" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reminder_log_pkey" PRIMARY KEY ("key")
);
