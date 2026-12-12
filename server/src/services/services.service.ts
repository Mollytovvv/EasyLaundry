
import { getDatabase } from "../config/postgres.js";

export interface ServiceInput {
  name: string;
  description: string;
  category: string;
  price: number;
  unit: string;
  estimatedDuration: string;
}

export interface ServiceRecord {
  serviceId: number;
  name: string;
  description: string | null;
  category: string;
  price: number;
  unit: string;
  estimatedDuration: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date | null;
}

interface ServiceRow extends Omit<ServiceRecord, "price"> {
  price: number | string;
}

export class ServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "ServiceError";
    this.statusCode = statusCode;
  }
}

const serviceSelect = `
  SELECT
    "ServiceId" AS "serviceId",
    "ServiceName" AS name,
    "Description" AS description,
    "Category" AS category,
    "Price" AS price,
    "Unit" AS unit,
    "EstimatedDuration" AS "estimatedDuration",
    "IsActive" AS "isActive",
    "CreatedAt" AS "createdAt",
    "UpdatedAt" AS "updatedAt"
  FROM public."Services"
`;

function mapServiceRecord(row: ServiceRow): ServiceRecord {
  return {
    ...row,
    price: Number(row.price),
  };
}

function validateServiceInput(input: ServiceInput): void {
  if (
    !input.name ||
    !input.description ||
    !input.category ||
    !input.unit ||
    !input.estimatedDuration
  ) {
    throw new ServiceError("Please complete all required service details.");
  }

  if (input.name.length > 120) {
    throw new ServiceError("Service name cannot exceed 120 characters.");
  }

  if (input.description.length > 500) {
    throw new ServiceError("Description cannot exceed 500 characters.");
  }

  if (input.category.length > 50) {
    throw new ServiceError("Category cannot exceed 50 characters.");
  }

  if (input.unit.length > 30) {
    throw new ServiceError("Pricing unit cannot exceed 30 characters.");
  }

  if (input.estimatedDuration.length > 50) {
    throw new ServiceError("Estimated duration cannot exceed 50 characters.");
  }

  if (
    !Number.isFinite(input.price) ||
    input.price <= 0 ||
    input.price > 99999999.99
  ) {
    throw new ServiceError(
      "Enter a valid price between 0.01 and 99,999,999.99."
    );
  }
}

async function ensureUniqueServiceName(
  name: string,
  excludedServiceId?: number
): Promise<void> {
  const pool = getDatabase();

  let query = `
    SELECT "ServiceId"
    FROM public."Services"
    WHERE LOWER("ServiceName") = LOWER($1)
  `;

  const values: (string | number)[] = [name.trim()];

  if (excludedServiceId !== undefined) {
    query += ` AND "ServiceId" <> $2`;
    values.push(excludedServiceId);
  }

  query += " LIMIT 1";

  const result = await pool.query(query, values);

  if (result.rows.length > 0) {
    throw new ServiceError("A service with this name already exists.", 409);
  }
}

export async function getAllServices(
  includeInactive = false
): Promise<ServiceRecord[]> {
  const pool = getDatabase();

  const query = `
    ${serviceSelect}
    ${includeInactive ? "" : 'WHERE "IsActive" = TRUE'}
    ORDER BY "CreatedAt" DESC, "ServiceId" DESC
  `;

  const result = await pool.query<ServiceRow>(query);

  return result.rows.map(mapServiceRecord);
}

export async function getServiceById(
  serviceId: number,
  includeInactive = false
): Promise<ServiceRecord> {
  const pool = getDatabase();

  const result = await pool.query<ServiceRow>(
    `
      ${serviceSelect}
      WHERE "ServiceId" = $1
      ${includeInactive ? "" : 'AND "IsActive" = TRUE'}
    `,
    [serviceId]
  );

  if (result.rows.length === 0) {
    throw new ServiceError("Service not found.", 404);
  }

  return mapServiceRecord(result.rows[0]);
}

export async function createService(
  input: ServiceInput
): Promise<ServiceRecord> {
  validateServiceInput(input);
  await ensureUniqueServiceName(input.name);

  const pool = getDatabase();

  const result = await pool.query<ServiceRow>(
    `
      INSERT INTO public."Services" (
        "ServiceName",
        "Description",
        "Category",
        "Price",
        "Unit",
        "EstimatedDuration",
        "IsActive",
        "CreatedAt",
        "UpdatedAt"
      )
      VALUES ($1, $2, $3, $4, $5, $6, TRUE, CURRENT_TIMESTAMP, NULL)
      RETURNING
        "ServiceId" AS "serviceId",
        "ServiceName" AS name,
        "Description" AS description,
        "Category" AS category,
        "Price" AS price,
        "Unit" AS unit,
        "EstimatedDuration" AS "estimatedDuration",
        "IsActive" AS "isActive",
        "CreatedAt" AS "createdAt",
        "UpdatedAt" AS "updatedAt"
    `,
    [
      input.name.trim(),
      input.description.trim(),
      input.category.trim(),
      input.price,
      input.unit.trim(),
      input.estimatedDuration.trim(),
    ]
  );

  return mapServiceRecord(result.rows[0]);
}

export async function updateService(
  serviceId: number,
  input: ServiceInput
): Promise<ServiceRecord> {
  validateServiceInput(input);
  await getServiceById(serviceId, true);
  await ensureUniqueServiceName(input.name, serviceId);

  const pool = getDatabase();

  const result = await pool.query<ServiceRow>(
    `
      UPDATE public."Services"
      SET
        "ServiceName" = $2,
        "Description" = $3,
        "Category" = $4,
        "Price" = $5,
        "Unit" = $6,
        "EstimatedDuration" = $7,
        "UpdatedAt" = CURRENT_TIMESTAMP
      WHERE "ServiceId" = $1
      RETURNING
        "ServiceId" AS "serviceId",
        "ServiceName" AS name,
        "Description" AS description,
        "Category" AS category,
        "Price" AS price,
        "Unit" AS unit,
        "EstimatedDuration" AS "estimatedDuration",
        "IsActive" AS "isActive",
        "CreatedAt" AS "createdAt",
        "UpdatedAt" AS "updatedAt"
    `,
    [
      serviceId,
      input.name.trim(),
      input.description.trim(),
      input.category.trim(),
      input.price,
      input.unit.trim(),
      input.estimatedDuration.trim(),
    ]
  );

  if (result.rows.length === 0) {
    throw new ServiceError("Unable to update this service.", 404);
  }

  return mapServiceRecord(result.rows[0]);
}

export async function updateServiceStatus(
  serviceId: number,
  isActive: boolean
): Promise<ServiceRecord> {
  await getServiceById(serviceId, true);

  const pool = getDatabase();

  const result = await pool.query<ServiceRow>(
    `
      UPDATE public."Services"
      SET
        "IsActive" = $2,
        "UpdatedAt" = CURRENT_TIMESTAMP
      WHERE "ServiceId" = $1
      RETURNING
        "ServiceId" AS "serviceId",
        "ServiceName" AS name,
        "Description" AS description,
        "Category" AS category,
        "Price" AS price,
        "Unit" AS unit,
        "EstimatedDuration" AS "estimatedDuration",
        "IsActive" AS "isActive",
        "CreatedAt" AS "createdAt",
        "UpdatedAt" AS "updatedAt"
    `,
    [serviceId, isActive]
  );

  if (result.rows.length === 0) {
    throw new ServiceError("Unable to update service status.", 404);
  }

  return mapServiceRecord(result.rows[0]);
}

export async function deactivateService(
  serviceId: number
): Promise<ServiceRecord> {
  return updateServiceStatus(serviceId, false);
}
