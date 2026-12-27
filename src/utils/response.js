export function sendSuccess(res, data = null, statusCode = 200, meta = null) {
  const payload = {
    status: 'success',
    data,
  };

  if (meta) {
    payload.meta = meta;
  }

  return res.status(statusCode).json(payload);
}

export function sendCreated(res, data) {
  return sendSuccess(res, data, 201);
}

export function sendNoContent(res) {
  return res.status(204).send();
}
