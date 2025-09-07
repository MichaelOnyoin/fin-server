const { Router } = require('express');
const prisma = require('../db/prisma');

const r = Router();

r.get('/trial-balance', async (req, res) => {
  const { from, to } = req.query;
  const lines = await prisma.journalLine.findMany({
    include: { account: true, journal: true }
  });
  const map = new Map();
  for (const l of lines) {
    const key = l.accountCode;
    const row = map.get(key) || { code: l.accountCode, name: l.account.name, debit: 0, credit: 0 };
    row.debit += Number(l.debit);
    row.credit += Number(l.credit);
    map.set(key, row);
  }
  res.json(Array.from(map.values()));
});

module.exports = r;