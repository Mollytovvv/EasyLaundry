
import { getDatabase } from "../config/postgres.js";

export interface BusinessSettings {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  updatedAt: string;
}

export interface UpdateBusinessSettingsInput {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
}

interface BusinessSettingsRow {
  BusinessName: string;
  BusinessEmail: string;
  BusinessPhone: string;
  BusinessAddress: string;
  UpdatedAt: Date | string;
}

function mapBusinessSettings(
  row: BusinessSettingsRow
): BusinessSettings {
  return {
    businessName: row.BusinessName,
    businessEmail: row.BusinessEmail,
    businessPhone: row.BusinessPhone,
    businessAddress: row.BusinessAddress,
    updatedAt: new Date(row.UpdatedAt).toISOString(),
  };
}

export async function getBusinessSettings(): Promise<BusinessSettings> {
  const pool = getDatabase();

  const result = await pool.query<BusinessSettingsRow>(`
    SELECT
      "BusinessName",
      "BusinessEmail",
      "BusinessPhone",
      "BusinessAddress",
      "UpdatedAt"
    FROM public."BusinessSettings"
    WHERE "SettingsId" = 1
  `);

  if (result.rows.length === 0) {
    throw new Error("Business settings have not been initialized.");
  }

  return mapBusinessSettings(result.rows[0]);
}

export async function updateBusinessSettings(
  input: UpdateBusinessSettingsInput,
  adminId: number
): Promise<BusinessSettings> {
  const pool = getDatabase();

  const result = await pool.query<BusinessSettingsRow>(
    `
      UPDATE public."BusinessSettings"
      SET
        "BusinessName" = $1,
        "BusinessEmail" = $2,
        "BusinessPhone" = $3,
        "BusinessAddress" = $4,
        "UpdatedAt" = CURRENT_TIMESTAMP AT TIME ZONE 'UTC',
        "UpdatedBy" = $5
      WHERE "SettingsId" = 1
      RETURNING
        "BusinessName",
        "BusinessEmail",
        "BusinessPhone",
        "BusinessAddress",
        "UpdatedAt"
    `,
    [
      input.businessName,
      input.businessEmail,
      input.businessPhone,
      input.businessAddress,
      adminId,
    ]
  );

  if (result.rows.length === 0) {
    throw new Error("Business settings have not been initialized.");
  }

  return mapBusinessSettings(result.rows[0]);
}
