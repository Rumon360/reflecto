import { useState } from "react";
import { z, ZodSchema } from "zod";

type ActionResult<T = unknown> = {
  error?: string;
  success?: boolean;
  data?: T; // Include data field to hold returned data
};

type UseActionResult<T> = {
  execute: (data: T) => Promise<void>;
  loading: boolean;
  error: string | null;
};

type UseActionOptions<R = unknown> = {
  onSuccess?: (data: R) => void; // Pass data on success
  onError?: (error: string) => void;
};

export function useAction<T, R>(
  action: (data: T) => Promise<ActionResult<R>>,
  schema: ZodSchema<T>,
  options?: UseActionOptions<R>
): UseActionResult<T> {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = async (data: T) => {
    setLoading(true);
    setError(null);

    const validation = schema.safeParse(data);
    if (!validation.success) {
      const errorMessage =
        validation.error.errors[0].message || "Validation failed";
      setError(errorMessage);
      options?.onError?.(errorMessage);
      setLoading(false);
      return;
    }

    try {
      const result = await action(validation.data);
      if (result.error) {
        setError(result.error);
        options?.onError?.(result.error);
      } else {
        options?.onSuccess?.(result.data!); // Use non-null assertion as data is expected to be present on success
      }
    } catch (err) {
      console.error(err);
      const errorMessage =
        "An error occurred while executing the action. Please try again.";
      setError(errorMessage);
      options?.onError?.(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return { execute, loading, error }; // No resultData here
}
