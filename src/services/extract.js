const prisma = require('../db/prisma');
const { analyzeInvoiceFromBlobUrl } = require('../azure/formRecognizer');

async function runExtraction(documentId, blobUrl) {
  const { doc } = await analyzeInvoiceFromBlobUrl(blobUrl);
  if (!doc) throw new Error('No document returned');
  else {
    console.log("Document returned successfully");
    const invoice = doc.fields;
        console.log("Vendor Name:", invoice.VendorName?.valueString);
        console.log("Customer Name:", invoice.CustomerName?.valueString);
        console.log("Invoice Date:", invoice.InvoiceDate?.valueDate);
        console.log("Due Date:", invoice.DueDate?.valueDate);

        // console.log("Items:");
        // const items = invoice.Items?.valueArray ?? [];
        // for (const { valueObject: item } of items) {
        //     console.log(item);
        //     console.log("-", item.ProductCode?.content ?? "<no product code>");
        //     console.log("  Description:", item.Description?.valueString);
        //     console.log("  Quantity:", item.Quantity?.valueNumber);
        //     console.log("  Date:", item.Date?.valueDate);
        //     console.log("  Unit:", item.Unit?.valueNumber);
        //     console.log("  Unit Price:", item.UnitPrice?.valueCurrency.amount);
        //     console.log("  Tax:", item.Tax?.valueCurrency.amount);
           
        // }

        //console.log("Subtotal:", invoice.SubTotal?.valueCurrency.amount);
        // console.log("Previous Unpaid Balance:", invoice.PreviousUnpaidBalance?.valueCurrency.amount);
        // console.log("Tax:", invoice.TotalTax?.valueCurrency.amount);

  }

  // Map fields safely
  const get = (name) => (doc.fields)?.[name]?.value;
  const vendorName = get('VendorName') || get('VendorAddressRecipient') || undefined;
  const total = Number(get('InvoiceTotal') ?? get('AmountDue') ?? 0);
  const tax = Number(get('TotalTax') ?? 0);
  const currency = get('InvoiceTotal')?.currency || get('AmountDue')?.currency || 'UGX';
  const invoiceDate = get('InvoiceDate') ? new Date(get('InvoiceDate')) : undefined;

  await prisma.extraction.upsert({
    where: { documentId },
    update: {
      model: 'prebuilt-invoice',
      json: doc,
      totalAmount: total,
      currency,
      documentDate: invoiceDate,
      vendorName,
      confidence: doc.confidence ?? 0.8
    },
    create: {
      documentId,
      model: 'prebuilt-invoice',
      json: doc,
      totalAmount: total,
      currency,
      documentDate: invoiceDate,
      vendorName,
      confidence: doc.confidence ?? 0.8
    }
  });

  await prisma.document.update({ where: { id: documentId }, data: { status: 'extracted' } });
}

module.exports = { runExtraction };


