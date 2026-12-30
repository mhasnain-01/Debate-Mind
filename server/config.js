import { fileURLToPath } from 'node:url';

// Read the .env file from the project root, if it exists.
try {
  process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
} catch {
  // No .env file: the app runs in demo mode.
}
