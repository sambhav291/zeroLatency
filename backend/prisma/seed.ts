import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create sample patients
  const patient1 = await prisma.user.create({
    data: {
      email: 'patient@test.com',
      password: await bcrypt.hash('password123', 10),
      name: 'John Doe',
      phone: '+1234567890',
      role: 'PATIENT'
    }
  });

  await prisma.user.create({
    data: {
      email: 'jane@test.com',
      password: await bcrypt.hash('password123', 10),
      name: 'Jane Smith',
      phone: '+1234567891',
      role: 'PATIENT'
    }
  });

  // Create sample doctors
  const doctor1User = await prisma.user.create({
    data: {
      email: 'dr.heart@telecare.com',
      password: await bcrypt.hash('doctor123', 10),
      name: 'Dr. Sarah Johnson',
      phone: '+1234567892',
      role: 'DOCTOR'
    }
  });

  const doctor1 = await prisma.doctor.create({
    data: {
      userId: doctor1User.id,
      specialty: 'Cardiology',
      bio: 'Board-certified cardiologist with 15+ years of experience.',
      fee: 800,
      locationLat: 40.7128,
      locationLng: -74.0060,
      availability: {
        monday: ['09:00-12:00', '14:00-17:00'],
        tuesday: ['09:00-12:00', '14:00-17:00'],
        wednesday: ['09:00-12:00'],
        thursday: ['09:00-12:00', '14:00-17:00'],
        friday: ['09:00-12:00']
      }
    }
  });

  const doctor2User = await prisma.user.create({
    data: {
      email: 'dr.skin@telecare.com',
      password: await bcrypt.hash('doctor123', 10),
      name: 'Dr. Michael Chen',
      phone: '+1234567893',
      role: 'DOCTOR'
    }
  });

  await prisma.doctor.create({
    data: {
      userId: doctor2User.id,
      specialty: 'Dermatology',
      bio: 'Specialist in skin conditions and cosmetic dermatology.',
      fee: 600,
      locationLat: 40.7580,
      locationLng: -73.9855,
      availability: {
        monday: ['10:00-13:00', '15:00-18:00'],
        wednesday: ['10:00-13:00', '15:00-18:00'],
        friday: ['10:00-13:00', '15:00-18:00']
      }
    }
  });

  const doctor3User = await prisma.user.create({
    data: {
      email: 'dr.mind@telecare.com',
      password: await bcrypt.hash('doctor123', 10),
      name: 'Dr. Emily Rodriguez',
      phone: '+1234567894',
      role: 'DOCTOR'
    }
  });

  await prisma.doctor.create({
    data: {
      userId: doctor3User.id,
      specialty: 'Psychiatry',
      bio: 'Compassionate mental health professional specializing in anxiety and depression.',
      fee: 700,
      locationLat: 40.7300,
      locationLng: -73.9950,
      availability: {
        tuesday: ['11:00-14:00', '16:00-19:00'],
        thursday: ['11:00-14:00', '16:00-19:00'],
        saturday: ['09:00-12:00']
      }
    }
  });

  // Create sample appointment
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 2);
  futureDate.setHours(10, 0, 0, 0);

  await prisma.appointment.create({
    data: {
      patientId: patient1.id,
      doctorId: doctor1.id,
      specialty: 'Cardiology',
      datetime: futureDate,
      status: 'PAID',
      paymentId: 'pay_seed_12345'
    }
  });

  console.log('✅ Database seeded successfully!');
  console.log('\n📋 Sample accounts:');
  console.log('Patient: patient@test.com / password123');
  console.log('Doctor (Cardiology): dr.heart@telecare.com / doctor123');
  console.log('Doctor (Dermatology): dr.skin@telecare.com / doctor123');
  console.log('Doctor (Psychiatry): dr.mind@telecare.com / doctor123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
