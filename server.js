const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

const flipHistory = [];
const MAX_HISTORY = 5;

const stats = { total: 0, heads: 0, tails: 0 };
const currentStreak = { value: null, count: 0 };
const longestStreak = { value: null, count: 0 };

app.use(express.static(path.join(__dirname, 'public')));

app.get('/flip', (req, res) => {
  const result = Math.random() < 0.5 ? 'heads' : 'tails';
  flipHistory.unshift(result);
  if (flipHistory.length > MAX_HISTORY) flipHistory.pop();
  stats.total++;
  stats[result]++;
  if (currentStreak.value === result) {
    currentStreak.count++;
  } else {
    currentStreak.value = result;
    currentStreak.count = 1;
  }
  if (currentStreak.count > longestStreak.count) {
    longestStreak.value = currentStreak.value;
    longestStreak.count = currentStreak.count;
  }
  res.json({ result });
});

app.get('/history', (req, res) => {
  res.json({ history: [...flipHistory] });
});

app.get('/stats', (req, res) => {
  res.json({
    ...stats,
    currentStreak: { ...currentStreak },
    longestStreak: { ...longestStreak }
  });
});

app.post('/reset', (req, res) => {
  flipHistory.length = 0;
  stats.total = 0; stats.heads = 0; stats.tails = 0;
  currentStreak.value = null; currentStreak.count = 0;
  longestStreak.value = null; longestStreak.count = 0;
  res.json({ ok: true, message: 'All data reset' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Coin flip server running on port ${PORT}`);
  });
}

module.exports = app;
