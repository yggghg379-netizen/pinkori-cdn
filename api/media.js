const { get } = require("@vercel/blob");
const { Readable } = require("node:stream");

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Range, If-None-Match");
  res.setHeader("Access-Control-Expose-Headers", "Content-Length, Content-Type, ETag, Accept-Ranges");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET" && req.method !== "HEAD") return res.status(405).end();

  const pathname = String(req.query.pathname || "");
  const valid = /^(mp3\/[a-zA-Z0-9][a-zA-Z0-9 ._-]{0,180}\.mp3|picturemusic\/[a-zA-Z0-9][a-zA-Z0-9 ._-]{0,180}\.png)$/i.test(pathname);
  if (!valid) return res.status(400).json({ error: "Invalid media path" });

  try {
    const file = await get(pathname, { access: "private" });
    if (!file || file.statusCode !== 200) return res.status(404).end("Media not found");
    res.setHeader("Content-Type", file.blob.contentType || (pathname.startsWith("mp3/") ? "audio/mpeg" : "image/png"));
    res.setHeader("Content-Length", String(file.blob.size));
    res.setHeader("ETag", file.blob.etag);
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (req.method === "HEAD") return res.status(200).end();
    return Readable.fromWeb(file.stream).pipe(res);
  } catch (error) {
    console.error("PINKORI CDN media error:", error);
    return res.status(404).end("Media not found");
  }
};
