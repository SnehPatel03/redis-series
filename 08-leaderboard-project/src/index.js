import express from "express";
import Redis from "ioredis";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
app.use(express.json());
const currentDir = path.dirname(fileURLToPath(import.meta.url));
app.use(express.static(path.join(currentDir, "../public")));

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");
const leaderboardKey = "leaderboard:scores";
// INCR for a single vlaude increment of the value of a key by 1.
app.post("/post/:id/view", async (req, res) => {
  const postId = req.params.id;
  await redis.incr(`post:${postId}:views`);
  res.json({ message: "View counted" });
});

// this are main endpoints for leaderboard project.
// INCRBY for incrementing the value of a key by a specific amount.
app.post("/leaderboard/score", async (req, res) => {
  const userId = String(req.body?.userId ?? "").trim();
  const score = Number(req.body?.score);

  if (!userId || !Number.isSafeInteger(score) || score < 1) {
    return res.status(400).json({ message: "Provide a user ID and a positive whole-number score." });
  }

  const totalScore = await redis.zincrby(leaderboardKey, score, userId);
  res.json({ message: "Score updated", userId, totalScore });
});

// Leaderboard with top 10 using the 'zrevrange' command to retrieve the top 10 users from the sorted set.
app.get("/leaderboard", async (req, res) => {
  const topUsers = await redis.zrevrange(leaderboardKey, 0, 9, "WITHSCORES");
  res.json({ users: topUsers });
});

// Endpoint to get the rank of a specific user in the leaderboard using the 'zrevrank' command to retrieve the rank of a specific user in the sorted set.
app.get('/leaderboard/:userId/rank', async (req, res) => {
  const userId = req.params.userId;
  const rank = await redis.zrevrank(leaderboardKey, userId);
  if (rank !== null) {
    res.json({ userId, rank: rank + 1 }); // Adding 1 to convert from 0-based index to rank
  } else {
    res.status(404).json({ message: 'User not found in leaderboard' });
  }
});

app.listen(3000, () => {
  console.log("App is Listening on the http://localhost:3000 ");
});
