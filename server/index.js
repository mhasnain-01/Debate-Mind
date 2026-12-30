import './config.js';
import { createApp } from './app.js';
import { openDatabase } from './db.js';
import { providerNames } from './services/ai.js';

const port = Number(process.env.PORT) || 5050;
const app = createApp(openDatabase());

app.listen(port, '127.0.0.1', (error) => {
  if (error) {
    console.error(`Could not start the server on port ${port}: ${error.message}`);
    process.exit(1);
  }
  const names = providerNames();
  console.log(`DebateMind server: http://localhost:${port}`);
  console.log(names.length ? `AI: ${names.join(', then ')}` : 'AI: demo mode (no API key found)');
});
