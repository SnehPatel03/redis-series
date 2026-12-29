import express from 'express';
import Redis from 'ioredis';

const app = express();
app.use(express.json());

const redis = new Redis('redis://localhost:6379');

const BANNER_KEY = 'site_banner';

app.post('/banner', async (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }
  await redis.set(BANNER_KEY, message || 'welcome to SNEH PATEL\'s world'); //set redis key with default value if message is not provided
  res.json({ success: true });
});

app.get('/banner', async (req, res) => {
  const message = await redis.get(BANNER_KEY);
  res.json({ message: message || 'welcome to SNEH PATEL\'s world' });
});

app.delete('/banner', async (req, res) => {
  await redis.del(BANNER_KEY); // delete the banner key from Redis
  res.json({ success: true });
});

app.get('/banner/exists', async (req, res) => {
  const exists = await redis.exists(BANNER_KEY);
  res.json({ exists: Boolean(exists) });
});

app.listen(3000, () => {
  console.log('Server is running on localhost:3000');
});     