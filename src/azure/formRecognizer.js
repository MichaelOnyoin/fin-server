//old working
const { DocumentAnalysisClient, AzureKeyCredential } = require('@azure/ai-form-recognizer');
const { env } = require('../env');

const client = new DocumentAnalysisClient(env.AZURE_DI_ENDPOINT, new AzureKeyCredential(env.AZURE_DI_KEY));

async function analyzeInvoiceFromBlobUrl(blobUrl) {
  // Use prebuilt-invoice model; blob must be publicly accessible or have SAS
  // const poller = await client.beginAnalyzeDocument('prebuilt-invoice', { urlSource: blobUrl });
  const poller = await client.beginAnalyzeDocumentFromUrl('prebuilt-invoice', blobUrl);
  const { documents, pages } = await poller.pollUntilDone();
  const doc = documents ? documents[0] : undefined;
  return { doc, pages };
}
module.exports = { analyzeInvoiceFromBlobUrl };

