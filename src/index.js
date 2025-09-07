const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { env } = require('./env');
const health = require('./routes/health');
const uploads = require('./routes/uploads');
const diWebhook = require('./routes/diWebhook');
const documents = require('./routes/documents');
const journal = require('./routes/journal');
const reports = require('./routes/reports');

const app = express();
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '20mb' }));

app.use('/health', health);
app.use('/uploads', uploads);
app.use('/diwebhook', diWebhook);
app.use('/documents', documents);
app.use('/journal', journal);
app.use('/reports', reports);

app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
});