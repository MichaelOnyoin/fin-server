const { Router } = require('express');
const prisma = require('../db/prisma');
const { ensureContainer, issueUploadSAS } = require('../azure/blob');
const crypto = require('crypto');

const r = Router();

r.post('/sas', async (req, res) => {
  const { filename } = req.body;
  if (!filename) return res.status(400).json({ error: 'filename required' });
  await ensureContainer();
  const id = crypto.randomUUID();
  const blobName = `${id}/${filename}`;
  const { sasUrl } = await issueUploadSAS(blobName);
  const blobUrl = sasUrl.split('?')[0];
  console.log('Generated SAS URL for blob:', blobUrl);
  const doc = await prisma.document.create({
    data: { id, source: 'web', originalName: filename, blobUrl, status: 'ingested' }
  });
  res.json({ documentId: doc.id, sasUrl });
});

module.exports = r;