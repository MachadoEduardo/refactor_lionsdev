import { NextFunction, Request, Response } from 'express';
import { DomainError } from '../../domain/domain-error';
import { ConflictError, InvalidInputError, NotFoundError } from '../../application/application-errors';

function statusCodeFor(error: unknown): number {
  if (error instanceof DomainError || error instanceof InvalidInputError) return 400;
  if (error instanceof NotFoundError) return 404;
  if (error instanceof ConflictError) return 409;
  if (error instanceof SyntaxError) return 400;
  return 500;
}

export function errorHandler(error: unknown, _request: Request, response: Response, _next: NextFunction) {
  const statusCode = statusCodeFor(error);
  if (statusCode === 500) {
    console.error(error);
    response.status(500).json({ error: 'Erro interno do servidor' });
    return;
  }
  response.status(statusCode).json({ error: (error as Error).message });
}
