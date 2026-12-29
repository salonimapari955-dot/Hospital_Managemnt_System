import dns from "node:dns";

// Fix MongoDB Atlas SRV DNS resolution on Windows
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDatabase();

    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

    server.on('error', (error) => {
      console.error(`Failed to start HTTP server: ${error.message}`);
      process.exit(1);
    });
  } catch (error) {
    console.error(`Server startup failed: ${error.message}`);
    process.exit(1);
  }
}

startServer();
