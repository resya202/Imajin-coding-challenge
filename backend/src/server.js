// src/server.js
const app = require('./app');
const { config } = require('./config');

const PORT = config.port;

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
