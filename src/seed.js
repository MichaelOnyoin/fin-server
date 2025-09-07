const prisma = require('./db/prisma');

async function main() {
  const accounts = [
    { code: '1000', name: 'Cash', type: 'Asset' },
    { code: '2100', name: 'Accounts Payable', type: 'Liability' },
    { code: '2200', name: 'VAT Payable', type: 'Liability' },
    { code: '4000', name: 'Revenue', type: 'Revenue' },
    { code: '6100', name: 'Office Supplies', type: 'Expense' },
    { code: '6199', name: 'Misc Expense', type: 'Expense' }
  ];
  for (const a of accounts) {
    await prisma.account.upsert({ where: { code: a.code }, update: a, create: a });
  }
  console.log('Seeded base accounts');
}

main()
  .then(() => process.exit(0))
  .catch(e => {
    console.error(e);
    process.exit(1);
  });