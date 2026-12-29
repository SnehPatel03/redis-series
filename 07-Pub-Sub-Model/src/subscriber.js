import Redis from "ioredis";
const subscriber = new Redis();

subscriber.subscribe("notifications", (err) => {
  if (err) {
    console.error("Failed to subscribe: %s", err.message);
  } else {
    console.log(`Subscribed to the "notifications" channel`);
  }
});

subscriber.on("message", (channel, message) => {
  console.log("Received message from channel ", channel, JSON.parse(message));
});
