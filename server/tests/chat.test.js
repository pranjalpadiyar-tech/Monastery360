const request = require('supertest');
const app = require('../src/app');

describe('Real-time AI Heritage Chat API (/api/chat)', () => {
  it('should return real-time weather information when asked about weather', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'Gangtok weather kaisa hai?' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('answer');
    expect(res.body.answer).toMatch(/weather|temperature|°C|Clear|Cloudy|Rain/i);
    expect(res.body.sources).toBeDefined();
    expect(res.body.sources.length).toBeGreaterThan(0);
  });

  it('should return Dubdi Monastery when asked about oldest monastery', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'Which is the oldest monastery in Sikkim?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toContain('Dubdi');
    expect(res.body.answer).toContain('1701');
  });

  it('should return Gangtok when asked about capital of Sikkim', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'Sikkim ka capital kya hai?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toContain('Gangtok');
  });

  it('should return Kanchenjunga info specifically when asked', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'What is Mount Kanchenjunga?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toContain('Kanchenjunga');
    expect(res.body.answer).toContain('8,586');
  });

  it('should return Tashiding specific information when asked about Bhumchu', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'Tell me about Bhumchu festival at Tashiding' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toContain('Tashiding');
    expect(res.body.answer).toContain('Bhumchu');
    expect(res.body.answer).not.toContain('Dharma Chakra Centre'); // Should NOT be Rumtek!
  });

  it('should return rich capability guide when asked "tum kya kr skte ho"', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'tum kya kr skte ho' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toContain('Monastery360');
    expect(res.body.answer).toContain('Cham Mask Dances');
    expect(res.body.answer).toContain('Mountain Weather');
    expect(res.body.answer).not.toContain("Regarding 'tum kya kr skte ho'"); // Fixed!
  });

  it('should return identity introduction when asked "tum kaun ho"', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'tum kaun ho' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toContain('AI Heritage Assistant');
  });

  it('should return warm welcome when greeted with "namaste"', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'namaste' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toContain('Tashi Delek');
  });
});
