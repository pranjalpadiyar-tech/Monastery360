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

  describe('Master Upgrade Verification: 15 Core Inquiries & Context Memory', () => {
    it('1. Who founded Rumtek Monastery? (specific founder/history, not generic boilerplate)', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ question: 'Who founded Rumtek Monastery?' });

      expect(res.status).toBe(200);
      expect(res.body.answer).toMatch(/Karmapa|Gyurmed Namgyal|Changchub Dorje|16th Gyalwa Karmapa/i);
      expect(res.body.sources.length).toBeGreaterThan(0);
    });

    it('2. What is the history of Pemayangtse Monastery? (era and historical foundation)', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ question: 'What is the history of Pemayangtse Monastery?' });

      expect(res.status).toBe(200);
      expect(res.body.answer).toMatch(/Pemayangtse|Lhatsun Chhenpo|1705|Chhogyal Chhagdor Namgyal/i);
    });

    it('3. What is Bhumchu? (holy water divination at Tashiding)', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ question: 'What is Bhumchu?' });

      expect(res.status).toBe(200);
      expect(res.body.answer).toMatch(/Bhumchu|Tashiding|water|divination|vase/i);
    });

    it('4. Explain Buddhism in simple language (Four Noble Truths / philosophy)', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ question: 'Explain Buddhism in simple language.' });

      expect(res.status).toBe(200);
      expect(res.body.answer).toMatch(/Buddhism|Four Noble Truths|Dukkha|Eightfold Path|Nirvana|Buddha/i);
    });

    it('5. Who was Gautama Buddha? (general knowledge / encyclopedic grounding)', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ question: 'Who was Gautama Buddha?' });

      expect(res.status).toBe(200);
      expect(res.body.answer).toMatch(/Buddha|Siddhartha|Gautama|spiritual|enlighten/i);
    });

    it('6. Compare Rumtek and Pemayangtse Monastery (side-by-side comparative synthesis)', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ question: 'Compare Rumtek and Pemayangtse Monastery.' });

      expect(res.status).toBe(200);
      expect(res.body.answer).toMatch(/Rumtek/i);
      expect(res.body.answer).toMatch(/Pemayangtse/i);
      expect(res.body.answer).toMatch(/Kagyu|Nyingma/i);
    });

    it('7. Where is Tashiding Monastery located? (geographic positioning in West Sikkim)', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ question: 'Where is Tashiding Monastery located?' });

      expect(res.status).toBe(200);
      expect(res.body.answer).toMatch(/Tashiding|West Sikkim|Yuksom|Rangeet/i);
    });

    it('8. How can I reach Gangtok? (transit, airport and rail connectivity)', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ question: 'How can I reach Gangtok?' });

      expect(res.status).toBe(200);
      expect(res.body.answer).toMatch(/Bagdogra|Pakyong|NJP|NH-10|Air|Rail/i);
    });

    it('9. What is Pang Lhabsol? (Kanchenjunga worship and warrior dance)', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ question: 'What is Pang Lhabsol?' });

      expect(res.status).toBe(200);
      expect(res.body.answer).toMatch(/Pang Lhabsol|Kanchenjunga|Khangchendzonga|guardian/i);
    });

    it('10. Tell me about the oldest monastery in Sikkim (identifies Dubdi 1701 AD)', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ question: 'Tell me about the oldest monastery in Sikkim.' });

      expect(res.status).toBe(200);
      expect(res.body.answer).toContain('Dubdi');
      expect(res.body.answer).toContain('1701');
    });

    it('11. Dubdi monastery kab bana tha? (accurate Hindi inquiry response)', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ question: 'Dubdi monastery kab bana tha?' });

      expect(res.status).toBe(200);
      expect(res.body.answer).toMatch(/दुबदी|1701/);
    });

    it('12. Rumtek aur Enchey mein kya difference hai? (Hindi comparison synthesis)', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ question: 'Rumtek aur Enchey mein kya difference hai?' });

      expect(res.status).toBe(200);
      expect(res.body.answer).toMatch(/रुमटेक|Rumtek/);
      expect(res.body.answer).toMatch(/एनचेय|Enchey/);
      expect(res.body.answer).toMatch(/तुलना|Comparison/i);
    });

    it('13. Multi-turn memory: resolves follow-up "Who founded it?" using chat history', async () => {
      const history = [
        { role: 'user', content: 'Tell me about Enchey Monastery' },
        { role: 'assistant', content: 'Enchey Monastery is located in Gangtok.' }
      ];

      const res = await request(app)
        .post('/api/chat')
        .send({
          question: 'Who founded it?',
          history
        });

      expect(res.status).toBe(200);
      expect(res.body.answer).toMatch(/Enchey/i);
      expect(res.body.answer).toMatch(/Druptob Karpo|founder|1840/i);
    });

    it('14. Multi-turn memory: resolves follow-up "Explain in Hindi" using chat history', async () => {
      const history = [
        { role: 'user', content: 'Tell me about Dubdi Monastery' },
        { role: 'assistant', content: 'Dubdi was established in 1701 by Lhatsun Namkha Jigme.' }
      ];

      const res = await request(app)
        .post('/api/chat')
        .send({
          question: 'Explain in Hindi.',
          history
        });

      expect(res.status).toBe(200);
      expect(res.body.answer).toMatch(/दुबदी|1701/);
    });

    it('15. What can you do? (capabilities guide)', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ question: 'What can you do?' });

      expect(res.status).toBe(200);
      expect(res.body.answer).toContain('Monastery360');
      expect(res.body.answer).toMatch(/Monastery History|Sacred Festivals|Mountain Weather/i);
    });

    it('16. Honest Fallback: Non-existent topic returns honest non-hallucinatory message', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ question: 'xyzqwertynonexistentheritagetopic12345' });

      expect(res.status).toBe(200);
      expect(res.body.answer).toMatch(/could not find verified historical records|क्षमा करें|प्रमाणित/i);
      expect(res.body.answer).not.toMatch(/Regarding your inquiry about.*xyzqwertynonexistent/i);
    });
  });
});
