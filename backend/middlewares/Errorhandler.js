import logger from "../utils/logger.js";

const clientErrors = [
  "ValidationError",
  "JsonWebTokenError",
  "TokenExpiredError",
  "MulterError",
];

const serverErrors = [
  "PrismaClientValidationError",
  "PrismaClientKnownRequestError",
  "PrismaClientUnknownRequestError",
  "PrismaClientRustPanicError",
  "PrismaClientInitializationError",
  "TypeError",
  "ReferenceError",
  "SyntaxError",
];

export const ErrorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  logger.error(err.message, {
    name: err.name,
    code: err.code,
    path: req.originalUrl,
    method: req.method,
    stack: err.stack,
  });

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Invalid JSON body",
      code: "INVALID_JSON",
    });
  }

  if (err.name === "ValidationError") {
    return res.status(400).json({
      message: "Validation Error",
      code: "VALIDATION_ERROR",
      errors: err.details || err.message,
    });
  }

  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      message: "Invalid token - please login again",
      code: "INVALID_TOKEN",
      unauthorized: "Unauthorized - No Token",
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      message: "Token expired - please login again",
      code: "TOKEN_EXPIRED",
      unauthorized: "Unauthorized - No Token",
    });
  }

  if (err.name === "MulterError") {
    return res.status(400).json({
      message: err.message || "File upload failed",
      code: err.code || "UPLOAD_ERROR",
    });
  }

  if (err.status === 401 || err.statusCode === 401) {
    return res.status(401).json({
      message: err.message || "Authentication required - please login again",
      code: err.code || "AUTH_REQUIRED",
      unauthorized: "Unauthorized - No Token",
    });
  }

  if (err.status === 403 || err.statusCode === 403) {
    return res.status(403).json({
      message: err.message || "Access denied - insufficient permissions",
      code: err.code || "ACCESS_DENIED",
    });
  }

  if (err.name === "PrismaClientKnownRequestError") {
    if (err.code === "P2002") {
      return res.status(409).json({
        message: "A record with this value already exists",
        code: "DUPLICATE_ENTRY",
      });
    }
    if (err.code === "P2025") {
      return res.status(404).json({
        message: "Record not found",
        code: "NOT_FOUND",
      });
    }
  }

  if (serverErrors.includes(err.name)) {
    return res.status(500).json({
      message: "Internal server error",
      code: "INTERNAL_ERROR",
    });
  }

  if (clientErrors.includes(err.name)) {
    return res.status(400).json({
      message: err.message || "Request failed",
      code: err.code || "BAD_REQUEST",
    });
  }

  const status = err.status || err.statusCode || 500;
  return res.status(status).json({
    message: status < 500 ? err.message || "Request failed" : "Internal server error",
    code: err.code || (status < 500 ? "BAD_REQUEST" : "INTERNAL_ERROR"),
  });
};
