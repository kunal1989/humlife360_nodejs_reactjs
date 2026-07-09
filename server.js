require('dotenv').config();

const app = require('./src/app');
const env = require('./src/config/env');

const port = env.port;

app.listen(port, () => {
  console.log(`HumLife360 API running on port ${port} (Node ${process.version})`);
});
