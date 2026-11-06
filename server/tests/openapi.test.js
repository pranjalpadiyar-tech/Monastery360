const request = require('supertest');
const app = require('../src/app');

describe('Open APIs & Free Datasets (/api/openapi)', () => {
  it('GET /api/openapi/weather/live returns real-time mountain meteorological telemetry', async () => {
    const res = await request(app).get('/api/openapi/weather/live?location=gangtok');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('location');
    expect(res.body).toHaveProperty('temperature');
    expect(res.body).toHaveProperty('elevation');
    expect(res.body).toHaveProperty('condition');
    expect(res.body).toHaveProperty('source');
  });

  it('GET /api/openapi/weather/all-districts returns live telemetry for 5 Sikkim districts', async () => {
    const res = await request(app).get('/api/openapi/weather/all-districts');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('districts');
    expect(res.body.districts.length).toBe(5);
    expect(res.body.districts[0]).toHaveProperty('temperature');
    expect(res.body.districts[0]).toHaveProperty('elevation');
  });

  it('GET /api/openapi/weather/monastery returns precision real-time telemetry for specific monastery', async () => {
    const res = await request(app).get('/api/openapi/weather/monastery?slug=rumtek-monastery');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('monasteryName');
    expect(res.body).toHaveProperty('temperature');
    expect(res.body).toHaveProperty('elevation');
    expect(res.body).toHaveProperty('advisory');
  });

  it('GET /api/openapi/circuits returns the sacred pilgrimage circuits dataset', async () => {
    const res = await request(app).get('/api/openapi/circuits');
    expect(res.status).toBe(200);
    expect(res.body.circuits).toBeDefined();
    expect(res.body.circuits.length).toBeGreaterThanOrEqual(3);
    expect(res.body.circuits[0].name).toContain('Western Pilgrimage');
  });

  it('GET /api/openapi/glossary returns the multi-lingual sacred monastic terminology dataset', async () => {
    const res = await request(app).get('/api/openapi/glossary');
    expect(res.status).toBe(200);
    expect(res.body.terms).toBeDefined();
    expect(res.body.terms.length).toBeGreaterThanOrEqual(5);
    expect(res.body.terms[0]).toHaveProperty('english');
    expect(res.body.terms[0]).toHaveProperty('hindi');
    expect(res.body.terms[0]).toHaveProperty('nepali');
  });

  it('GET /api/openapi/export-dataset returns full platform open data export in JSON', async () => {
    const res = await request(app).get('/api/openapi/export-dataset');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('platform');
    expect(res.body).toHaveProperty('license');
    expect(res.body.monasteries.length).toBeGreaterThanOrEqual(5);
  });

  it('GET /api/openapi/export-csv returns tabular CSV open data', async () => {
    const res = await request(app).get('/api/openapi/export-csv');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('Name,Slug,Sect,Era');
    expect(res.text).toContain('Rumtek');
  });

  it('GET /api/openapi/asi-monuments returns ASI protected monuments dataset', async () => {
    const res = await request(app).get('/api/openapi/asi-monuments');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('monuments');
    expect(res.body.monuments.length).toBeGreaterThanOrEqual(4);
    expect(res.body.monuments[0]).toHaveProperty('id', 'N-SK-1');
  });

  it('GET /api/openapi/elevation-profiles returns mountain hiking and trail elevation gains', async () => {
    const res = await request(app).get('/api/openapi/elevation-profiles');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('trails');
    expect(res.body.trails.length).toBeGreaterThanOrEqual(3);
    expect(res.body.trails[0]).toHaveProperty('elevationGain');
  });
});
