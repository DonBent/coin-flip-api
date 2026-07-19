const request = require('supertest');
const app = require('../server');

describe('GET /flip', () => {
  it('responds with HTTP 200', async () => {
    const res = await request(app).get('/flip');
    expect(res.statusCode).toBe(200);
  });

  it('returns JSON with a "result" field', async () => {
    const res = await request(app).get('/flip');
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body).toHaveProperty('result');
  });

  it('result is either "heads" or "tails"', async () => {
    const res = await request(app).get('/flip');
    expect(['heads', 'tails']).toContain(res.body.result);
  });

  it('produces both outcomes across many flips (statistical sanity)', async () => {
    const results = new Set();
    for (let i = 0; i < 40; i++) {
      const res = await request(app).get('/flip');
      results.add(res.body.result);
    }
    expect(results.has('heads')).toBe(true);
    expect(results.has('tails')).toBe(true);
  });
});

describe('GET /history', () => {
  it('responds with HTTP 200 and a history array', async () => {
    const res = await request(app).get('/history');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('history');
    expect(Array.isArray(res.body.history)).toBe(true);
  });

  it('history entries are only "heads" or "tails"', async () => {
    await request(app).get('/flip');
    const res = await request(app).get('/history');
    res.body.history.forEach(entry => {
      expect(['heads', 'tails']).toContain(entry);
    });
  });

  it('history length does not exceed MAX_HISTORY (5)', async () => {
    // Flush state first
    await request(app).post('/reset');
    for (let i = 0; i < 10; i++) await request(app).get('/flip');
    const res = await request(app).get('/history');
    expect(res.body.history.length).toBeLessThanOrEqual(5);
  });
});

describe('GET /stats', () => {
  beforeEach(async () => {
    await request(app).post('/reset');
  });

  it('responds with HTTP 200', async () => {
    const res = await request(app).get('/stats');
    expect(res.statusCode).toBe(200);
  });

  it('returns total, heads, tails counts', async () => {
    const res = await request(app).get('/stats');
    expect(res.body).toHaveProperty('total');
    expect(res.body).toHaveProperty('heads');
    expect(res.body).toHaveProperty('tails');
  });

  it('total = heads + tails after several flips', async () => {
    for (let i = 0; i < 6; i++) await request(app).get('/flip');
    const res = await request(app).get('/stats');
    expect(res.body.total).toBe(res.body.heads + res.body.tails);
  });

  it('returns currentStreak and longestStreak objects', async () => {
    const res = await request(app).get('/stats');
    expect(res.body).toHaveProperty('currentStreak');
    expect(res.body).toHaveProperty('longestStreak');
  });
});

describe('POST /reset', () => {
  it('responds with HTTP 200 and ok:true', async () => {
    const res = await request(app).post('/reset');
    expect(res.statusCode).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('clears history and resets stats to zero', async () => {
    for (let i = 0; i < 3; i++) await request(app).get('/flip');
    await request(app).post('/reset');

    const [histRes, statsRes] = await Promise.all([
      request(app).get('/history'),
      request(app).get('/stats'),
    ]);
    expect(histRes.body.history).toHaveLength(0);
    expect(statsRes.body.total).toBe(0);
    expect(statsRes.body.heads).toBe(0);
    expect(statsRes.body.tails).toBe(0);
  });
});
