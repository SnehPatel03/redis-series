// Consumer Side
import { Worker } from "bullmq";
import { connection } from "./queue.js";
    

const worker = new Worker(
  "emails",
  async (job) => {
    console.log("Job is Processing...", job.id, job.name, job.data);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    console.log("Job is Done!!", job.id, job.name, job.data);
  },
  { connection },
);

worker.on("completed", (job) => {
  console.log(
    "Job is Completelyy done!! dont worry",
    job.name,
    job.id,
    job.finishedOn,
  );
});

worker.on("failed", (job, err) => {
  console.log(
    "Job is failed dur to some kind of errors",
    job.id,
    job.name,
    job.data,
    err,
  );
});
