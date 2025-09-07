const prisma = require('../db/prisma');

async function mapAccounts(vendorName) {
  // Default map; extend with ML/rules later
  const ap = await prisma.account.findUnique({ where: { code: '2100' } });
  if (!ap) throw new Error('Seed account 2100 (A/P) missing');
  const expenseFallback = await prisma.account.findUnique({ where: { code: '6199' } });
  if (!expenseFallback) throw new Error('Seed account 6199 (Misc Expense) missing');

  const vendor = vendorName ? await prisma.vendor.findUnique({ where: { name: vendorName } }) : null;
  return {
    ap: '2100',
    taxPayable: '2200',
    expenseFallback: vendor?.defaultExpenseAccount ?? '6199'
  };
}

module.exports = { mapAccounts };