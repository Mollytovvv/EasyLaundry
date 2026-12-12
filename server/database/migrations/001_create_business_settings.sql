
BEGIN;

CREATE TABLE IF NOT EXISTS public."BusinessSettings" (
    "SettingsId" integer PRIMARY KEY DEFAULT 1,
    "BusinessName" varchar(150) NOT NULL,
    "BusinessEmail" varchar(254) NOT NULL,
    "BusinessPhone" varchar(20) NOT NULL DEFAULT '',
    "BusinessAddress" varchar(500) NOT NULL DEFAULT '',
    "UpdatedAt" timestamp(6) without time zone NOT NULL
        DEFAULT (CURRENT_TIMESTAMP AT TIME ZONE 'UTC'),
    "UpdatedBy" integer,

    CONSTRAINT "CK_BusinessSettings_Singleton"
        CHECK ("SettingsId" = 1),

    CONSTRAINT "FK_BusinessSettings_Users"
        FOREIGN KEY ("UpdatedBy")
        REFERENCES public."Users" ("UserId")
        ON DELETE SET NULL
);

INSERT INTO public."BusinessSettings" (
    "SettingsId",
    "BusinessName",
    "BusinessEmail",
    "BusinessPhone",
    "BusinessAddress"
)
VALUES (
    1,
    'EasyLaundry',
    'easylaundrybymolly@gmail.com',
    '',
    ''
)
ON CONFLICT ("SettingsId") DO NOTHING;

COMMIT;
