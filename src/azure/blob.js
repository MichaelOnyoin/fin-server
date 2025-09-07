const { BlobServiceClient, generateBlobSASQueryParameters, BlobSASPermissions, SASProtocol, StorageSharedKeyCredential } = require('@azure/storage-blob');
const { env } = require('../env');

const blobService = BlobServiceClient.fromConnectionString(env.AZURE_STORAGE_CONNECTION_STRING);
const containerClient = blobService.getContainerClient(env.AZURE_BLOB_CONTAINER);

exports.containerClient = containerClient;

exports.ensureContainer = async function ensureContainer() {
  await containerClient.createIfNotExists();
};

// exports.issueUploadSAS = async function issueUploadSAS(blobName) {
//   // Returns the public blob URL (no SAS token)
//   const url = containerClient.getBlockBlobClient(blobName).url;
//   return { url };
// };

exports.issueUploadSAS = async function issueUploadSAS(blobName) {
  // Only works with Account Key auth
  const conn = env.AZURE_STORAGE_CONNECTION_STRING;
  const accountMatch = /AccountName=([^;]+)/.exec(conn);
  const keyMatch = /AccountKey=([^;]+)/.exec(conn);
  if (!accountMatch || !keyMatch) throw new Error('Connection string must include AccountName and AccountKey');
  const accountName = accountMatch[1];
  const accountKey = keyMatch[1];
  const cred = new StorageSharedKeyCredential(accountName, accountKey);
  const expiresOn = new Date(Date.now() + 15 * 60 * 1000);
  const sas = generateBlobSASQueryParameters({
    containerName: env.AZURE_BLOB_CONTAINER,
    blobName,
    expiresOn,
    protocol: SASProtocol.Https,
    permissions: BlobSASPermissions.parse('cw'), // create+write
  }, cred).toString();
  const url = `${containerClient.getBlockBlobClient(blobName).url}?${sas}`;
  //const url = `${containerClient.getBlockBlobClient(blobName).url}`;
  return { sasUrl: url, expiresOn };
};