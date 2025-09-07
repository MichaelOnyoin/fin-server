const { Router } = require('express');
const prisma = require('../db/prisma');
const { runExtraction } = require('../services/extract');

const r = Router();

r.post('/:documentId/run', async (req, res) => {
  const { documentId } = req.params;
  const doc = await prisma.document.findUnique({ where: { id: documentId } });
  if (!doc) return res.status(404).json({ error: 'not found' });
  await runExtraction(doc.id, `${doc.blobUrl}`);
  res.json({ ok: true });
});


module.exports = r;