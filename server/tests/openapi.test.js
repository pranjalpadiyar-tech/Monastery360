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

  it('GET /api/openapi/datasets/catalog returns catalog of Scikit-Learn & Kaggle datasets', async () => {
    const res = await request(app).get('/api/openapi/datasets/catalog');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('datasets');
    expect(res.body.datasets.length).toBe(4);
    expect(res.body.datasets.some(d => d.id === 'sklearn-monastery-clusters')).toBe(true);
    expect(res.body.datasets.some(d => d.id === 'kaggle-tourism-footfall')).toBe(true);
  });

  it('GET /api/openapi/kaggle/tourism returns JSON tourism footfall series and CSV export', async () => {
    const jsonRes = await request(app).get('/api/openapi/kaggle/tourism');
    expect(jsonRes.status).toBe(200);
    expect(jsonRes.body).toHaveProperty('data');
    expect(jsonRes.body.data.length).toBe(12);
    expect(jsonRes.body.data[0]).toHaveProperty('domesticTourists');

    const csvRes = await request(app).get('/api/openapi/kaggle/tourism/csv');
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers['content-type']).toContain('text/csv');
    expect(csvRes.text).toContain('Domestic_Tourists');
  });

  it('GET /api/openapi/kaggle/climate returns high-altitude climate normals and CSV export', async () => {
    const jsonRes = await request(app).get('/api/openapi/kaggle/climate');
    expect(jsonRes.status).toBe(200);
    expect(jsonRes.body).toHaveProperty('data');
    expect(jsonRes.body.data.length).toBe(12);
    expect(jsonRes.body.data[0]).toHaveProperty('station');

    const csvRes = await request(app).get('/api/openapi/kaggle/climate/csv');
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers['content-type']).toContain('text/csv');
    expect(csvRes.text).toContain('Mountain_Visibility_Idx');
  });

  it('GET /api/openapi/kaggle/sentiment returns pilgrim sentiment ratings and CSV export', async () => {
    const jsonRes = await request(app).get('/api/openapi/kaggle/sentiment');
    expect(jsonRes.status).toBe(200);
    expect(jsonRes.body).toHaveProperty('data');
    expect(jsonRes.body.data.length).toBe(8);

    const csvRes = await request(app).get('/api/openapi/kaggle/sentiment/csv');
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers['content-type']).toContain('text/csv');
    expect(csvRes.text).toContain('Serenity_Score');
  });

  it('GET /api/openapi/sklearn/clusters returns ML KMeans clusters and recommendations', async () => {
    const res = await request(app).get('/api/openapi/sklearn/clusters');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('clusters');
    expect(res.body.clusters.length).toBe(3);
    expect(res.body).toHaveProperty('monasteries');
    expect(res.body.monasteries.length).toBe(10);
    expect(res.body.monasteries[0]).toHaveProperty('similarityScore');
    expect(res.body.monasteries[0]).toHaveProperty('name');
  });
});
