import { Response } from 'express';
import prisma from '../prismaClient';
import { AuthRequest } from '../middleware/auth.middleware';
import { createVideoRoom } from '../services/video.service';

export const startConsultation = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params; // appointment ID

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: { consultation: true }
    });

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    if (appointment.status !== 'PAID') {
      return res.status(400).json({ error: 'Appointment must be paid first' });
    }

    // If consultation already exists, return it
    if (appointment.consultation) {
      const videoUrl = `https://${process.env.DAILY_DOMAIN || 'your-domain.daily.co'}/${appointment.consultation.videoRoomId}`;
      return res.json({ 
        consultation: appointment.consultation,
        videoUrl 
      });
    }

    // Create video room
    const videoRoom = await createVideoRoom(id);

    // Create consultation record
    const consultation = await prisma.consultation.create({
      data: {
        appointmentId: id,
        videoRoomId: videoRoom.name,
        chatLog: []
      }
    });

    res.status(201).json({ 
      consultation,
      videoUrl: videoRoom.url
    });
  } catch (error: any) {
    console.error('Start consultation error:', error);
    res.status(500).json({ error: 'Failed to start consultation' });
  }
};

export const endConsultation = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params; // consultation ID
    const { notes, transcript } = req.body;

    const consultation = await prisma.consultation.findUnique({
      where: { id },
      include: { appointment: true }
    });

    if (!consultation) {
      return res.status(404).json({ error: 'Consultation not found' });
    }

    // Update consultation
    const updated = await prisma.consultation.update({
      where: { id },
      data: {
        notes: notes || consultation.notes,
        transcript: transcript || consultation.transcript,
        endedAt: new Date()
      }
    });

    // Update appointment status
    await prisma.appointment.update({
      where: { id: consultation.appointmentId },
      data: { status: 'COMPLETED' }
    });

    res.json({ consultation: updated });
  } catch (error: any) {
    console.error('End consultation error:', error);
    res.status(500).json({ error: 'Failed to end consultation' });
  }
};

export const addChatMessage = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params; // consultation ID
    const { message } = req.body;
    const userId = req.user!.id;

    const consultation = await prisma.consultation.findUnique({
      where: { id }
    });

    if (!consultation) {
      return res.status(404).json({ error: 'Consultation not found' });
    }

    const chatLog = (consultation.chatLog as any[]) || [];
    chatLog.push({
      sender: userId,
      message,
      timestamp: new Date().toISOString()
    });

    const updated = await prisma.consultation.update({
      where: { id },
      data: { chatLog }
    });

    res.json({ consultation: updated });
  } catch (error: any) {
    console.error('Add chat message error:', error);
    res.status(500).json({ error: 'Failed to add message' });
  }
};
