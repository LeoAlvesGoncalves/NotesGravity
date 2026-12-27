export class AppError extends Error {
  /**
   * @param {string} message Mensagem descritiva do erro
   * @param {number} [statusCode=400] Código HTTP
   * @param {string|null} [code=null] Código identificador interno
   * @param {any} [details=null] Detalhes adicionais (ex.: erros de validação)
   */
  constructor(message, statusCode = 400, code = null, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code || this.#defaultCode(statusCode);
    this.details = details;
    this.isOperational = true;

    Error.captureStackTrace?.(this, AppError);
  }

  #defaultCode(statusCode) {
    const map = {
      400: 'BAD_REQUEST',
      401: 'UNAUTHORIZED',
      403: 'FORBIDDEN',
      404: 'NOT_FOUND',
      409: 'CONFLICT',
      413: 'PAYLOAD_TOO_LARGE',
      415: 'UNSUPPORTED_MEDIA_TYPE',
      422: 'UNPROCESSABLE_ENTITY',
      500: 'INTERNAL_SERVER_ERROR',
    };
    return map[statusCode] || 'APP_ERROR';
  }
}
