const prisma = require('../db/prisma');
const { mapAccounts } = require('./mapping');

async function postInvoice(documentId, actor) {
  const doc = await prisma.document.findUnique({
    where: { id: documentId },
    include: { extraction: true }
  });
  if (!doc || !doc.extraction) throw new Error('Document or extraction missing');
  const x = doc.extraction;
  const mapped = await mapAccounts(x.vendorName ?? undefined);

  const expenses = Number(x.totalAmount ?? 0) - 0; // extend with VAT logic
  const total = Number(x.totalAmount ?? 0);

  // Create journal entry
  const j = await prisma.journalEntry.create({
    data: {
      documentId,
      entryDate: x.documentDate ?? new Date(),
      memo: `Invoice ${x.vendorName ?? ''}`,
      postedBy: actor
    }
  });

  const lines = [
    { journalId: j.id, accountCode: mapped.expenseFallback, debit: expenses, credit: 0, description: 'Expense' },
    { journalId: j.id, accountCode: mapped.ap, debit: 0, credit: total, description: 'A/P' }
  ];

  const dr = lines.reduce((s, l) => s + Number(l.debit), 0);
  const cr = lines.reduce((s, l) => s + Number(l.credit), 0);
  if (dr !== cr) throw new Error(`Unbalanced entry DR ${dr} vs CR ${cr}`);

  await prisma.journalLine.createMany({ data: lines });
  await prisma.document.update({ where: { id: documentId }, data: { status: 'posted' } });

  return j.id;
}

module.exports = { postInvoice };