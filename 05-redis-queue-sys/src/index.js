import express from "express";
import Redis from "ioredis";
const app = express();
app.use(express.json());
const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

app.post("/email-queue", async (req, res) => {
  const { email, subject, body } = req.body;
  const job = { email, subject, body, createdAt: new Date().toISOString() };
  await redis.lpush("email-queue", JSON.stringify({ job }));
  res.json({ queued: "true"});
});

app.get("/email-process", async (req, res) => {
  const job = await redis.rpop("email-queue");
  res.json({ job: JSON.parse(job) });
});

app.listen(3000, () => {
  console.log("Server is running on port http://localhost:3000");
});
