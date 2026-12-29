import express from "express";
import redis from "ioredis";

const app = express();
app.use(express.json());
const redisClient = new redis("redis://localhost:6379");

function otpProvider(phoneNumber) {
  return `{'otp:${phoneNumber}' }`;
}
app.post("/send-otp", async (req, res) => {
  const { phoneNumber } = req.body;
  const otp = Math.floor(100000 + Math.random() * 900000);
  await redisClient.set(otpProvider(phoneNumber), otp, "EX", 30); // here the otpProvider(phoneNumber) is a key and otp is a value. The EX is a TTL which is 30 seconds in this case.    
  res.send({ otp: otp, message: "OTP sent successfully" });
});

app.get("/verify-otp", async (req, res) => {
  const { phoneNumber, otp } = req.body;
  const storedOtp = await redisClient.get(otpProvider(phoneNumber));
  if (storedOtp === otp) {
    res.send({ message: "OTP verified successfully" });
  }
  if (storedOtp !== otp) {
    res.send({ message: "OTP verification failed" });
  }
});

app.get("/:phoneNumber/check-ttl", async (req, res) => {
  // time to live
  const { phoneNumber } = req.params;
  const ttl = await redisClient.ttl(otpProvider(phoneNumber));
  res.send({ ttl });
});

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
