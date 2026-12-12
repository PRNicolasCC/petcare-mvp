export class HttpError extends Error {
  constructor(status, message, details = undefined) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function notFound(message = 'Recurso no encontrado') {
  return new HttpError(404, message);
}

export function badRequest(message = 'Solicitud inválida', details = undefined) {
  return new HttpError(400, message, details);
}

export function forbidden(message = 'No tienes permiso para realizar esta acción') {
  return new HttpError(403, message);
}
