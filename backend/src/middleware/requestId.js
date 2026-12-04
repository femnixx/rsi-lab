import crypto from 'crypto';

// P9.3 │ NFR-18
// Request ID middleware: adds X-Request-ID header to every request
export function requestId(req, res, next) {
  const id = req.headers['x-request-id'] ?? crypto.randomUUID();
  res.setHeader('X-Request-ID', id);
  req.requestId = id;
  next();
}

// P9.3 │ NFR-18
// Masked request logger: masks NIMs and tokens in logs
export function maskedLogger(req, res, next) {
  const start = Date.now();
  const maskedPath = req.path
    .replace(/\/\d+/g, '/:id')
    .replace(/nim=[^&]+/g, 'nim=***');
  const maskedAuth = req.headers.authorization
    ? 'Bearer ****'
    : 'none';
  res.on('finish', () => {
    const duration = Date.now() - start;
    // eslint-disable-next-line no-console
    console.log(
      `[req] id=${req.requestId} method=${req.method} path=${maskedPath} ` +
      `status=${res.statusCode} duration=${duration}ms auth=${maskedAuth}`
    );
  });
  next();
}
