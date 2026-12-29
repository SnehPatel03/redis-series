import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");
// INCR for a single vlaude increment of the value of a key by 1.
app.post("/post/:id/view", async (req, res) => {
  const postId = req.params.id;
  await redis.incr(`post:${postId}:views`);
  res.json({ message: "View counted" });
});
// INCRBY for incrementing the value of a key by a specific amount.
app.post("/leaderboard/score", async (req, res) => {
  const userId = req.body.userId;
  const score = req.body.score;
  await redis.incrby(`user:${userId}:score`, score);
  res.json({ message: "Score updated" });
});
// Leaderboard with top 10 using the 'zrevrange' command to retrieve the top 10 users from the sorted set.
app.get("/leaderboard", async (req, res) => {
  const topUsers = await redis.zrevrange("leaderboard", 0, 9, "WITHSCORES");
  res.json({ users: topUsers });
});
// Endpoint to get the rank of a specific user in the leaderboard using the 'zrevrank' command to retrieve the rank of a specific user in the sorted set.
app.get('/leaderboard/:userId/rank', async (req, res) => {
  const userId = req.params.userId;
  const rank = await redis.zrevrank('leaderboard', userId);
  if (rank !== null) {
    res.json({ userId, rank: rank + 1 }); // Adding 1 to convert from 0-based index to rank
  } else {
    res.status(404).json({ message: 'User not found in leaderboard' });
  }
});
app.listen(3000, () => {
  console.log("App is Listening on the http://localhost:3000 ");
});
