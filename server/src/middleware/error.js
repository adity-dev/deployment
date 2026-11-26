const multer = require("multer");

function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
}

function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err?.code === 11000) {
    return res.status(409).json({ success: false, message: "Duplicate value" });
  }
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Server error"
  });
}

module.exports = { notFound, errorHandler };
