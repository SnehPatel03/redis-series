import express from "express";
import { emailQueue } from "./queue.js";

const app = express();
app.use(express.json());

app.post("/welcome-mail", async (req, res) => {
  const job = await emailQueue.add(
    "send-welcome-mail",
    {
      to: req.body.to,
      from: req.body.from || "snehpatel1233@gmail.com",
      body: req.body.body || "Contant!!",
    },
    {
      attempts: 5,
      backoff: {
        type: "exponential",
        delay: 1000,
      },
    },
  );
  res.json({
    message: "Job is added to the Queue",
    jobId: job.id,
  });
});

app.listen(3000, () => {
  console.log("App is Listening on the http://localhost:3000 ");
});
