'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '../../../lib/api';
import { getUser } from '../../../lib/auth';
import { useSocket } from '../../../hooks/useSocket';
import JitsiVideo from '../../../components/JitsiVideo';
import ChatPanel from '../../../components/ChatPanel';
import LiveTranscription from '../../../components/LiveTranscription';

export default function ConsultationRoomPage() {
  const router = useRouter();
  const params = useParams();
  const appointmentId = params.id as string;

  const [consultation, setConsultation] = useState<any>(null);
  const [roomName, setRoomName] = useState('');
  const [loading, setLoading] = useState(true);
  const [transcript, setTranscript] = useState('');

  const user = typeof window !== 'undefined' ? getUser() : null;
  const { joinRoom, leaveRoom, sendMessage, messages } = useSocket();

  useEffect(() => {
    initializeConsultation();

    return () => {
      if (consultation) {
        leaveRoom(consultation.id);
      }
    };
  }, [appointmentId]);

  const initializeConsultation = async () => {
    try {
      // Start or get existing consultation
      const res = await api.post(`/consultations/${appointmentId}/start`);
      setConsultation(res.data.consultation);
      
      // Extract room name from Jitsi URL
      const url = res.data.videoUrl;
      const roomNameFromUrl = url.split('/').pop();
      setRoomName(roomNameFromUrl || `telecare-${appointmentId}`);

      // Join socket room
      joinRoom(res.data.consultation.id);

      // Load any existing transcript
      if (res.data.consultation.transcript) {
        setTranscript(res.data.consultation.transcript);
      }
    } catch (error: any) {
      console.error('Failed to initialize consultation:', error);
      alert('Failed to start consultation. Please try again.');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = (message: string) => {
    if (consultation) {
      sendMessage(consultation.id, message);
    }
  };

  const handleTranscriptUpdate = (text: string) => {
    setTranscript(text);
  };

  const handleEndConsultation = async () => {
    if (!consultation) return;

    const confirmEnd = confirm('Are you sure you want to end this consultation?');
    if (!confirmEnd) return;

    try {
      await api.post(`/consultations/${consultation.id}/end`, {
        notes: 'Consultation completed successfully.',
        transcript: transcript || 'No transcription available.'
      });

      leaveRoom(consultation.id);
      alert('Consultation ended successfully!');
      router.push('/dashboard');
    } catch (error) {
      console.error('Failed to end consultation:', error);
      alert('Failed to end consultation. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
          <p className="mt-4 text-white">Initializing consultation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="bg-gray-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Consultation Room</h1>
          <p className="text-sm text-gray-400">Patient ID: {appointmentId.slice(0, 8)}</p>
        </div>
        <button
          onClick={handleEndConsultation}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
        >
          End Consultation
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex p-6 gap-6 overflow-hidden">
        {/* Left: Video */}
        <div className="flex-1 min-h-0">
          <JitsiVideo
            roomName={roomName}
            userName={user?.name || 'Anonymous'}
            onEndCall={handleEndConsultation}
          />
        </div>

        {/* Right: Chat & Transcription */}
        <div className="w-96 flex flex-col gap-6">
          <div className="flex-1 min-h-0">
            <ChatPanel
              messages={messages}
              onSendMessage={handleSendMessage}
              currentUserId={user?.id || ''}
            />
          </div>
          <div className="flex-1 min-h-0">
            <LiveTranscription
              transcript={transcript}
              onTranscriptUpdate={handleTranscriptUpdate}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
