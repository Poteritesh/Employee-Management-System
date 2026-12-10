import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { getEnv } from "./config/env.js";

async function startServer() {
  const env = getEnv();
  await connectDB(env.mongodbUri);
  console.log("Connected to MongoDB");

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`Server listening on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received. Closing HTTP server...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

startServer().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
