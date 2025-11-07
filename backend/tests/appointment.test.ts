import request from 'supertest';
import app from '../src/app';

describe('Appointment API', () => {
  let authToken: string;
  let doctorId: string;

  beforeAll(async () => {
    // Login to get auth token
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'patient@test.com',
        password: 'password123'
      });

    authToken = loginRes.body.token;

    // Get a doctor ID
    const doctorsRes = await request(app)
      .get('/api/doctors')
      .query({ limit: 1 });

    doctorId = doctorsRes.body.doctors[0]?.id;
  });

  describe('POST /api/appointments', () => {
    it('should create a new appointment', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 3);

      const res = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          doctorId,
          specialty: 'General',
          datetime: futureDate.toISOString()
        });

      expect(res.status).toBe(201);
      expect(res.body.appointment).toHaveProperty('id');
      expect(res.body.appointment.status).toBe('BOOKED');
    });

    it('should fail without auth token', async () => {
      const res = await request(app)
        .post('/api/appointments')
        .send({
          doctorId,
          specialty: 'General',
          datetime: new Date().toISOString()
        });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/appointments/my', () => {
    it('should return user appointments', async () => {
      const res = await request(app)
        .get('/api/appointments/my')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('appointments');
      expect(Array.isArray(res.body.appointments)).toBe(true);
    });
  });
});
