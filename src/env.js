require('dotenv/config');

function required(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env ${name}`);
  return v;
}

const env = {
  PORT: Number(process.env.PORT || 4000),
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
  DATABASE_URL: required('DATABASE_URL'),
  AZURE_STORAGE_CONNECTION_STRING: required('AZURE_STORAGE_CONNECTION_STRING'),
  AZURE_BLOB_CONTAINER: required('AZURE_BLOB_CONTAINER'),
  AZURE_DI_ENDPOINT: required('AZURE_DI_ENDPOINT'),
  AZURE_DI_KEY: required('AZURE_DI_KEY'),
};

module.exports = { env };