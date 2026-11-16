const request = require('supertest');
const app = require('../src/app');

describe('Auth API Endpoints', () => {
  const testEmail = `lama.test.${Date.now()}@monastery360.org`;

  it('should reject signup with invalid email or short password', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        email: 'invalid-email',
        password: '123',
        name: 'T'
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });

  it('should successfully register a new user and return tokens', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        email: testEmail,
        password: 'ValidPassword123!',
        name: 'Karma Dorje',
        role: 'VISITOR'
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body).toHaveProperty('refreshToken');
    expect(res.body.user.email).toBe(testEmail.toLowerCase());
    expect(res.body.user.role).toBe('VISITOR');
  });

  it('should reject registration when email already exists', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        email: testEmail,
        password: 'AnotherPassword123!',
        name: 'Duplicate Karma'
      });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already exists/i);
  });

  it('should reject login with wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: 'WrongPassword'
      });

    expect(res.status).toBe(401);
  });

  it('should successfully log in with seeded admin credentials using admin/admin', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin',
        password: 'admin'
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body.user.role).toBe('ADMIN');
  });

  it('should successfully log in with admin@monastery360.org and password admin', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@monastery360.org',
        password: 'admin'
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body.user.role).toBe('ADMIN');
  });
});
