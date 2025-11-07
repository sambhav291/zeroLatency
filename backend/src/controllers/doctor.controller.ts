import { Request, Response } from 'express';
import prisma from '../prismaClient';

export const getDoctors = async (req: Request, res: Response) => {
  try {
    const { specialty, lat, lng, limit = 20 } = req.query;

    const where: any = {};
    if (specialty) {
      where.specialty = specialty as string;
    }

    // Simple query (distance calculation would require PostGIS or manual calculation)
    const doctors = await prisma.doctor.findMany({
      where,
      take: Number(limit),
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        }
      }
    });

    // If lat/lng provided, add mock distance for demo
    const doctorsWithDistance = doctors.map(doc => ({
      ...doc,
      distance: lat && lng ? Math.random() * 10 : null // Mock distance in km
    }));

    res.json({ doctors: doctorsWithDistance });
  } catch (error: any) {
    console.error('Get doctors error:', error);
    res.status(500).json({ error: 'Failed to fetch doctors' });
  }
};

export const getDoctorById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        }
      }
    });

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    res.json({ doctor });
  } catch (error: any) {
    console.error('Get doctor error:', error);
    res.status(500).json({ error: 'Failed to fetch doctor' });
  }
};
