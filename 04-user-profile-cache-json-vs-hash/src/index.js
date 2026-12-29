import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());
const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

app.post("/user/:id/json", async (req, res) => {
  await redis.set(`user:${req.params.id}`, JSON.stringify(req.body));
  res.json({ status: "JSON Formate" });
});
app.get("/user/:id/json", async (req, res) => {
  const data = await redis.get(`user:${req.params.id}`);
  res.json(JSON.parse(data));
});

app.post("/user/:id/hash",async (req, res) => {
  await redis.hset(`user:${req.params.id}:hash`, req.body); //hset is used to set multiple fields in a hash
  res.json({ status: "Hash Formate" });
});

app.get("/user/:id/hash", async (req, res) => {
  const user = await redis.hgetall(`user:${req.params.id}:hash`); //hgetall is used to get all fields in a hash
  res.json(user);
});

app.listen(3000, () => {
  console.log("Server is running on port http://localhost:3000");
});  