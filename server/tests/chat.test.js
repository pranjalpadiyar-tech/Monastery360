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

  it('should answer photography rules specifically and accurately', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'monastery me photo le sakte hain ya nahi?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toMatch(/फोटोग्राफी|प्रांगण|गर्भगृह|ड्रोन|photography/i);
    expect(res.body.answer).not.toContain('Regarding your inquiry');
  });

  it('should answer snowfall and seasonal questions specifically', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'sikkim me snowfall kis month me hoti hai?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toMatch(/बर्फबारी|जनवरी|लाचुंग|snowfall|winter/i);
  });

  it('should answer dress code and etiquette specifically', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'monastery me kya pehanna chahiye?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toMatch(/ड्रेस कोड|शालीन|जूते|परिक्रमा|etiquette/i);
  });

  it('should answer permits question accurately for Indian and foreign visitors', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'kya sikkim ghumne ke liye permit chahiye?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toMatch(/परमिट|नाथू ला|PAP|ILP|भारतीय/i);
  });

  it('should answer solo safety question affirmatively and informatively', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'kya sikkim solo travel ke liye safe hai?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toMatch(/सुरक्षित|safe|महिला|अपराध-मुक्त/i);
  });

  it('should explain Buddhist philosophy Four Noble Truths when asked', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'buddha ke char aarya satya kya hain?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toMatch(/चार आर्य सत्य|दुःख|अष्टांगिक मार्ग|Four Noble Truths/i);
  });

  it('should answer how to reach transportation questions with airports and railheads', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'sikkim kaise pahunche flight ya train se?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toMatch(/बागडोगरा|पाक्योंग|NJP|हवाई|सड़क/i);
  });

  it('should answer when Sikkim joined India accurately (16 May 1975, 36th Amendment)', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'sikkim bharat ka hissa kab bana tha?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toContain('16 मई 1975');
    expect(res.body.answer).toContain('36वें संविधान संशोधन');
  });

  it('should return exactly 6 districts when asked about districts of Sikkim', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'sikkim me kitne jile hain?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toContain('6 प्रशासनिक जिले');
    expect(res.body.answer).toContain('गंगटोक');
    expect(res.body.answer).toContain('मंगन');
    expect(res.body.answer).toContain('नामची');
  });

  it('should return Red Panda when asked about state animal of Sikkim', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'sikkim ka state animal kya hai?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toContain('लाल पांडा');
    expect(res.body.answer).toContain('Red Panda');
  });

  it('should answer Chogyal and first king question accurately', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'chogyal kaun the aur pehla chogyal kaun tha?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toContain('फुंतसोग नामग्याल');
    expect(res.body.answer).toContain('1642');
  });

  it('should answer Sangtok Palri wooden palace questions accurately', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'What is Sangtok Palri in Pemayangtse?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toContain('Sangtok Palri');
    expect(res.body.answer).toContain('Dungzin Rinpoche');
  });
});
