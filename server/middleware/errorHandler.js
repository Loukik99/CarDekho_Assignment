// 404 handler: catches unmatched routes, returns JSON instead of Express default HTML page.
export function notFound(req, res, next) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Global error handler: catches errors passed via next(err) or thrown in async routes.
// Centralizes error response shape so controllers don't each format their own.
export function errorHandler(err, req, res, next) {
  console.error(err.stack || err.message);
  const status = err.status || 500;
  res.status(status).json({
    error: err.publicMessage || "Something went wrong",
    details: err.message,
  });
}
