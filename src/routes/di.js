// routes/di.js
const express = require("express");
const multer = require("multer");
const {
  DocumentAnalysisClient,
  AzureKeyCredential,
} = require("@azure/ai-form-recognizer");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() }); // store file in memory

// ENV vars
const diEndpoint = process.env.AZURE_DI_ENDPOINT;
const diKey = process.env.AZURE_DI_KEY;

const diClient = new DocumentAnalysisClient(
  diEndpoint,
  new AzureKeyCredential(diKey)
);

/**
 * Analyze uploaded file with Document Intelligence
 */
router.post("/diwebhook/:id/run", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Missing file upload" });
    }

    const modelId = req.body.modelId || "prebuilt-invoice";

    // send file buffer directly
    const poller = await diClient.beginAnalyzeDocument(
      modelId,
      req.file.buffer, // 👈 raw file buffer
      {
        contentType: req.file.mimetype, // e.g. application/pdf, image/png
      }
    );

    const result = await poller.pollUntilDone();

    return res.json({
      status: "success",
      modelId,
      documents: result.documents,
      tables: result.tables,
      keyValuePairs: result.keyValuePairs,
    });
  } catch (err) {
    console.error("DI error:", err.message);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
