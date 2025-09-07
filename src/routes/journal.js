const { Router } = require('express');
const { postInvoice } = require('../services/posting');

const r = Router();

r.post('/:documentId/post', async (req, res) => {
  const { documentId } = req.params;
  const id = await postInvoice(documentId, 'system');
  res.json({ journalId: id });
});

module.exports = r;