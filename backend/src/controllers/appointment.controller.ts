import { Response } from 'express';
import prisma from '../prismaClient';
import { AuthRequest } from '../middleware/auth.middleware';
import { AppointmentStatus } from '@prisma/client';
import { processPayment, createPaymentOrder, verifyPaymentSignature } from '../services/payment.service';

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

    // Create Razorpay order
    const orderData = await createPaymentOrder(appointment.doctor.fee, appointment.id);

    res.json({ 
      appointment,
      order: orderData
    });
  } catch (error: any) {
    console.error('Payment initiation error:', error);
    res.status(500).json({ error: 'Failed to initiate payment' });
  }
};

export const verifyPayment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment verification data' });
    }

    // Verify signature
    const isValid = verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValid) {
      return res.status(400).json({ error: 'Invalid payment signature' });
    }

    // Update appointment status
    const updatedAppointment = await prisma.appointment.update({
      where: { id },
      data: {
        status: 'PAID',
        paymentId: razorpay_payment_id
      },
      include: {
        patient: { select: { id: true, name: true, email: true } },
        doctor: {
          include: { user: { select: { id: true, name: true, email: true } } }
        }
      }
    });

    res.json({ 
      success: true,
      appointment: updatedAppointment 
    });
  } catch (error: any) {
    console.error('Payment verification error:', error);
    res.status(500).json({ error: 'Payment verification failed' });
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
