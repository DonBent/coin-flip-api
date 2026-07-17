const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

const flipHistory = [];
const MAX_HISTORY = 5;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/flip', (req, res) => {
  const result = Math.random() < 0.5 ? 'heads' : 'tails';
  flipHistory.unshift(result);
  if (flipHistory.length > MAX_HISTORY) flipHistory.pop();
  res.json({ result });
});

app.get('/history', (req, res) => {
  res.json({ history: [...flipHistory] });
});

app.listen(PORT, () => {
  console.log(`Coin flip server running on port ${PORT}`);
});
