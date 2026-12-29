import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const publisher = new Redis();

app.post("/notifications", async (req, res) => {
  const payload = JSON.stringify({
    title: req.body.title,
    content: req.body.content || "No content provided",
  });

  await publisher.publish("notifications", payload);
  res.json({ message: "Notification sent" });
});

app.listen(3000, () => {
  console.log("App is Listening on the http://localhost:3000 ");
});
