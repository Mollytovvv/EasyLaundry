
import type { Request, Response } from "express";
import {
  createService,
  deactivateService,
  getAllServices,
  getServiceById,
  ServiceError,
  updateService,
  updateServiceStatus,
  type ServiceInput,
} from "../services/services.service.js";

function sendError(res: Response, error: unknown): void {
  if (error instanceof ServiceError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  console.error("Services API error:", error);

  res.status(500).json({
    success: false,
    message:
      "An unexpected error occurred while processing the service request.",
  });
}

function getServiceId(req: Request): number {
  const serviceId = Number(req.params.id);

  if (!Number.isInteger(serviceId) || serviceId <= 0) {
    throw new ServiceError("Invalid service ID.");
  }

  return serviceId;
}

function parseServiceInput(body: unknown): ServiceInput {
  if (!body || typeof body !== "object") {
    throw new ServiceError("Invalid service details.");
  }

  const data = body as Record<string, unknown>;

  const name = typeof data.name === "string" ? data.name.trim() : "";
  const description =
    typeof data.description === "string" ? data.description.trim() : "";
  const category =
    typeof data.category === "string" ? data.category.trim() : "";
  const unit = typeof data.unit === "string" ? data.unit.trim() : "";
  const estimatedDuration =
    typeof data.estimatedDuration === "string"
      ? data.estimatedDuration.trim()
      : "";

  const price =
    typeof data.price === "number" || typeof data.price === "string"
      ? Number(data.price)
      : NaN;

  if (!name || !description || !category || !unit || !estimatedDuration) {
    throw new ServiceError("Please complete all required service details.");
  }

  if (!Number.isFinite(price)) {
    throw new ServiceError("Enter a valid service price.");
  }

  return {
    name,
    description,
    category,
    price,
    unit,
    estimatedDuration,
  };
}

// GET /api/services
export async function getServices(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const includeInactive = req.auth?.role === "Admin";
    const services = await getAllServices(includeInactive);

    res.status(200).json({
      success: true,
      message: "Services retrieved successfully.",
      data: { services },
    });
  } catch (error) {
    sendError(res, error);
  }
}

// GET /api/services/:id
export async function getService(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const serviceId = getServiceId(req);
    const includeInactive = req.auth?.role === "Admin";

    const service = await getServiceById(serviceId, includeInactive);

    res.status(200).json({
      success: true,
      message: "Service retrieved successfully.",
      data: { service },
    });
  } catch (error) {
    sendError(res, error);
  }
}

// POST /api/services
export async function createServiceRecord(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const input = parseServiceInput(req.body);
    const service = await createService(input);

    res.status(201).json({
      success: true,
      message: "Service created successfully.",
      data: { service },
    });
  } catch (error) {
    sendError(res, error);
  }
}

// PUT /api/services/:id
export async function updateServiceRecord(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const serviceId = getServiceId(req);
    const input = parseServiceInput(req.body);

    const service = await updateService(serviceId, input);

    res.status(200).json({
      success: true,
      message: "Service updated successfully.",
      data: { service },
    });
  } catch (error) {
    sendError(res, error);
  }
}

// PATCH /api/services/:id/status
export async function changeServiceStatus(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const serviceId = getServiceId(req);
    const isActive = req.body?.isActive;

    if (typeof isActive !== "boolean") {
      throw new ServiceError(
        "A valid isActive boolean value is required."
      );
    }

    const service = await updateServiceStatus(serviceId, isActive);

    res.status(200).json({
      success: true,
      message: `Service ${isActive ? "activated" : "deactivated"} successfully.`,
      data: { service },
    });
  } catch (error) {
    sendError(res, error);
  }
}

// DELETE /api/services/:id
// Soft delete: preserves historical order references.
export async function deleteService(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const serviceId = getServiceId(req);
    const service = await deactivateService(serviceId);

    res.status(200).json({
      success: true,
      message:
        "Service deactivated successfully. Existing order records are preserved.",
      data: { service },
    });
  } catch (error) {
    sendError(res, error);
  }
}
