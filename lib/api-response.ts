import { ZodError } from "zod";

type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export function apiError(
  code: string,
  message: string,
  status: number,
  details?: unknown,
): Response {
  const body: ApiErrorBody = {
    error: {
      code,
      message,
      ...(details === undefined ? {} : { details }),
    },
  };

  return Response.json(body, { status });
}

export function handleApiError(error: unknown): Response {
  if (error instanceof ZodError) {
    return apiError(
      "VALIDATION_ERROR",
      "The submitted data is invalid.",
      400,
      error.flatten().fieldErrors,
    );
  }

  console.error(error);
  return apiError(
    "INTERNAL_ERROR",
    "FounderFit could not complete the request.",
    500,
  );
}
