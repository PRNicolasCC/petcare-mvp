import { HttpError } from './http-error.js';

export function parse(schema, data, message = 'Revisa los datos ingresados') {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    throw new HttpError(400, message, details);
  }
  return result.data;
}

export const CATEGORY_VALUES = ['veterinaria', 'peluqueria', 'paseos', 'guarderia'];
