const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/flip', (req, res) => {
  const result = Math.random() < 0.5 ? 'heads' : 'tails';
  res.json({ result });
});

app.listen(PORT, () => {
  console.log(`Coin flip server running on port ${PORT}`);
});
