module.exports = function handler(req, res) {
  res.statusCode = 200;
  res.setHeader("Content-Type", "application/json");
  res.end(
    JSON.stringify({
      ok: true,
      megaCredentials: Boolean(process.env.MEGA_S4_ACCESS_KEY_ID && process.env.MEGA_S4_SECRET_KEY),
      bucket: process.env.MEGA_S4_BUCKET || null,
      node: process.version,
    }),
  );
};
