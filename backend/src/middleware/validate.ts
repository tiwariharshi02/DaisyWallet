import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';

type RequestSource = 'body' | 'query' | 'params';

/**
 * Validates request body, query, or params against a Zod schema.
 * On success, replaces the source with parsed (coerced/trimmed) data.
 */
export function validate(schema: ZodSchema, source: RequestSource = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      next(result.error);
      return;
    }

    req[source] = result.data;
    next();
  };
}
