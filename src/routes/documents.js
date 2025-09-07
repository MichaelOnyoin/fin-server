const { Router } = require('express');
const prisma = require('../db/prisma');

const r = Router();

r.get('/', async (_req, res) => {
  const docs = await prisma.document.findMany({ include: { extraction: true } });
  res.json(docs);
});

r.get('/:id', async (req, res) => {
  const doc = await prisma.document.findUnique({ where: { id: req.params.id }, include: { extraction: true } });
  if (!doc) return res.status(404).json({ error: 'not found' });
  res.json(doc);
});

module.exports = r;