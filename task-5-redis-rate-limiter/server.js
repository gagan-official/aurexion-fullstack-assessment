import express from "express";
import { createClient } from "redis";
import { createRateLimitMiddleware } from "./index.js";

const app = express();
const redisClient = createClient({
  url: process.env.REDIS_URL ?? "redis://localhost:6379",
});
const port = Number(process.env.PORT ?? 3000);

redisClient.on("error", (error) => {
  console.error("Redis client error:", error);
});

await redisClient.connect();

app.use(
  "/api",
  createRateLimitMiddleware(redisClient, { limit: 100, windowSec: 60 }),
);
app.get("/api/resource", (_request, response) => {
  response.json({ message: "Request allowed" });
});

app.listen(port, () => {
  console.log(`Rate-limited API listening on port ${port}`);
});
