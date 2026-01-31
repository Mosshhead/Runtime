import { z } from 'zod';
import { insertPaperSchema, papers, analyzePaperSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  papers: {
    analyze: {
      method: 'POST' as const,
      path: '/api/analyze',
      input: analyzePaperSchema,
      responses: {
        200: z.custom<typeof papers.$inferSelect>(),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/papers',
      responses: {
        200: z.array(z.custom<typeof papers.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/papers/:id',
      responses: {
        200: z.custom<typeof papers.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/papers/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    }
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
