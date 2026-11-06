const request = require('supertest');
const app = require('../src/app');

describe('Monastery API Endpoints', () => {
  let adminToken;
  let visitorToken;

  beforeAll(async () => {
    // Log in as seeded Admin
    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@monastery360.org',
        password: 'Admin123!'
      });
    adminToken = adminRes.body.accessToken;

    // Log in as seeded Visitor
    const visitorRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'visitor@monastery360.org',
        password: 'Visitor123!'
      });
    visitorToken = visitorRes.body.accessToken;
  });

  it('GET /api/monasteries should return seeded monasteries', async () => {
    const res = await request(app).get('/api/monasteries');
    expect(res.status).toBe(200);
    expect(res.body.count).toBeGreaterThanOrEqual(3);
    const slugs = res.body.monasteries.map(m => m.slug);
    expect(slugs).toContain('rumtek-monastery');
    expect(slugs).toContain('enchey-monastery');
    expect(slugs).toContain('pemayangtse-monastery');
  });

  it('GET /api/monasteries?sect=Kagyu should filter by Kagyu sect', async () => {
    const res = await request(app).get('/api/monasteries?sect=Kagyu');
    expect(res.status).toBe(200);
    expect(res.body.monasteries.every(m => m.sect === 'Kagyu')).toBe(true);
  });

  it('GET /api/monasteries/:slug should return full details for Rumtek Monastery', async () => {
    const res = await request(app).get('/api/monasteries/rumtek-monastery');
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Rumtek Monastery');
    expect(res.body.sect).toBe('Kagyu');
    expect(res.body.timings).toBe('6:00 AM – 6:00 PM daily');
    expect(res.body).toHaveProperty('virtualTours');
    expect(res.body).toHaveProperty('festivals');
    expect(res.body).toHaveProperty('archiveItems');
  });

  it('POST /api/monasteries without token should fail with 401', async () => {
    const res = await request(app)
      .post('/api/monasteries')
      .send({
        name: 'Sanga Choeling Monastery',
        slug: 'sanga-choeling-test'
      });
    expect(res.status).toBe(401);
  });

  it('POST /api/monasteries with visitor token should fail with 403', async () => {
    const res = await request(app)
      .post('/api/monasteries')
      .set('Authorization', `Bearer ${visitorToken}`)
      .send({
        name: 'Sanga Choeling Monastery',
        slug: 'sanga-choeling-test'
      });
    expect(res.status).toBe(403);
  });

  it('POST /api/monasteries with admin token should create monastery', async () => {
    const newMonastery = {
      name: 'Sanga Choeling Monastery',
      slug: 'sanga-choeling-test',
      sect: 'Nyingma',
      era: '1697 AD',
      latitude: 27.2950,
      longitude: 88.2300,
      address: 'Pelling Ridge, West Sikkim 737113',
      timings: '7:00 AM – 5:00 PM daily',
      description: 'One of the oldest sanctuaries perched along the high mountain ridge opposite Pemayangtse.',
      history: 'Constructed in 1697 AD by Lama Lhatsun Chhenpo, accessible by a heritage forest walking trail.',
      images: ['https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80']
    };

    const res = await request(app)
      .post('/api/monasteries')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(newMonastery);

    expect(res.status).toBe(201);
    expect(res.body.monastery.slug).toBe('sanga-choeling-test');

    // Clean up created monastery
    const delRes = await request(app)
      .delete(`/api/monasteries/${res.body.monastery.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);
  });
});
