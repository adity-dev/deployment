function ok(res, data, message = "Success", status = 200) {
  return res.status(status).json({ success: true, data, message });
}

function fail(res, message, status = 400) {
  return res.status(status).json({ success: false, message });
}

module.exports = { ok, fail };
