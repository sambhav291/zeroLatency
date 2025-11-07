import { Response } from 'express';
import prisma from '../prismaClient';
import { AuthRequest } from '../middleware/auth.middleware';
import { AppointmentStatus } from '@prisma/client';
import { processPayment } from '../services/payment.service';

export const createAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const { doctorId, specialty, datetime } = req.body;
    const patientId = req.user!.id;

    if (!doctorId || !specialty || !datetime) {
      return res.status(400).json({ error: 'Doctor, specialty, and datetime are required' });
    }

    // Verify doctor exists
    const doctor = await prisma.doctor.findUnique({ where: { id: doctorId } });
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    // Create appointment
    const appointment = await prisma.appointment.create({
      data: {
        patientId,
        doctorId,
        specialty,
        datetime: new Date(datetime),
        status: 'BOOKED'
      },
      include: {
        patient: {
          select: { id: true, name: true, email: true }
        },
        doctor: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        }
      }
    });

    res.status(201).json({ appointment });
  } catch (error: any) {
    console.error('Create appointment error:', error);
    res.status(500).json({ error: 'Failed to create appointment' });
  }
};

export const getAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: {
          select: { id: true, name: true, email: true }
        },
        doctor: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        },
        consultation: true
      }
    });

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    res.json({ appointment });
  } catch (error: any) {
    console.error('Get appointment error:', error);
    res.status(500).json({ error: 'Failed to fetch appointment' });
  }
};

export const payForAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { paymentMethod = 'test' } = req.body;

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: { doctor: true }
    });

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    if (appointment.status === 'PAID' || appointment.status === 'COMPLETED') {
      return res.status(400).json({ error: 'Appointment already paid' });
    }

    // Process payment (mock or real)
    const paymentResult = await processPayment({
      amount: appointment.doctor.fee,
      currency: 'INR',
      method: paymentMethod
    });

    // Update appointment
    const updatedAppointment = await prisma.appointment.update({
      where: { id },
      data: {
        status: 'PAID',
        paymentId: paymentResult.paymentId
      },
      include: {
        patient: {
          select: { id: true, name: true, email: true }
        },
        doctor: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        }
      }
    });

    res.json({ appointment: updatedAppointment, payment: paymentResult });
  } catch (error: any) {
    console.error('Payment error:', error);
    res.status(500).json({ error: 'Payment failed' });
  }
};

export const getMyAppointments = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const role = req.user!.role;

    const where: any = role === 'PATIENT' 
      ? { patientId: userId }
      : { doctor: { userId } };

    const appointments = await prisma.appointment.findMany({
      where,
      orderBy: { datetime: 'desc' },
      include: {
        patient: {
          select: { id: true, name: true, email: true }
        },
        doctor: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        },
        consultation: true
      }
    });

    res.json({ appointments });
  } catch (error: any) {
    console.error('Get appointments error:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
};
