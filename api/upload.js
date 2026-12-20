const { handleUpload } = require("@vercel/blob/client");

const TYPES = {
  mp3: ["audio/mpeg"],
  picturemusic: ["image/png"]
};

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.PINKORITY_UPLOAD_SECRET) {
    return res.status(503).json({ error: "Upload is not configured: PINKORITY_UPLOAD_SECRET is missing" });
  }

  try {
    const result = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        let payload;
        try { payload = JSON.parse(clientPayload || "{}"); } catch { throw new Error("Invalid upload credentials"); }
        if (payload.secret !== process.env.PINKORITY_UPLOAD_SECRET) throw new Error("Unauthorized upload");
        const folder = String(payload.folder || "");
        const allowed = TYPES[folder];
        if (!allowed || !pathname.startsWith(folder + "/")) throw new Error("Invalid upload folder");
        const ext = pathname.split(".").pop().toLowerCase();
        if ((folder === "mp3" && ext !== "mp3") || (folder === "picturemusic" && ext !== "png")) {
          throw new Error("Invalid file extension");
        }
        return {
          access: "private",
          addRandomSuffix: false,
          allowOverwrite: true,
          allowedContentTypes: allowed,
          maximumSizeInBytes: folder === "mp3" ? 250 * 1024 * 1024 : 20 * 1024 * 1024
        };
      },
      onUploadCompleted: async ({ blob }) => {
        console.log("PINKORITY media uploaded:", blob.pathname);
      }
    });
    return res.status(200).json(result);
  } catch (error) {
    console.error("PINKORI CDN upload error:", error);
    return res.status(400).json({ error: error.message || "Upload failed" });
  }
};
