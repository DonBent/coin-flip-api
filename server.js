const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

const flipHistory = [];
const MAX_HISTORY = 5;

const stats = { total: 0, heads: 0, tails: 0 };

app.use(express.static(path.join(__dirname, 'public')));

app.get('/flip', (req, res) => {
  const result = Math.random() < 0.5 ? 'heads' : 'tails';
  flipHistory.unshift(result);
  if (flipHistory.length > MAX_HISTORY) flipHistory.pop();
  stats.total++;
  stats[result]++;
  res.json({ result });
});

app.get('/history', (req, res) => {
  res.json({ history: [...flipHistory] });
});

app.get('/stats', (req, res) => {
  res.json({ ...stats });
});

app.listen(PORT, () => {
  console.log(`Coin flip server running on port ${PORT}`);
});
