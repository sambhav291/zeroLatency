import axios from 'axios';

interface VideoRoom {
  name: string;
  url: string;
  privacy: string;
}

export const createVideoRoom = async (appointmentId: string): Promise<VideoRoom> => {
  // Mock implementation - returns a demo room
  // In production, use Daily.co API
  
  const roomName = `telecare-${appointmentId}`;
  
  // Mock response
  return {
    name: roomName,
    url: `https://${process.env.DAILY_DOMAIN || 'your-domain.daily.co'}/${roomName}`,
    privacy: 'private'
  };
};

// Real Daily.co implementation (commented out for now):
/*
export const createVideoRoom = async (appointmentId: string): Promise<VideoRoom> => {
  try {
    const roomName = `telecare-${appointmentId}`;
    
    const response = await axios.post(
      'https://api.daily.co/v1/rooms',
      {
        name: roomName,
        privacy: 'private',
        properties: {
          enable_chat: true,
          enable_screenshare: true,
          enable_recording: 'cloud',
          max_participants: 2,
          exp: Math.floor(Date.now() / 1000) + 7200 // 2 hours
        }
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.DAILY_API_KEY}`
        }
      }
    );

    return {
      name: response.data.name,
      url: response.data.url,
      privacy: response.data.privacy
    };
  } catch (error: any) {
    console.error('Daily.co API error:', error.response?.data || error.message);
    throw new Error('Failed to create video room');
  }
};

export const deleteVideoRoom = async (roomName: string): Promise<void> => {
  try {
    await axios.delete(
      `https://api.daily.co/v1/rooms/${roomName}`,
      {
        headers: {
          'Authorization': `Bearer ${process.env.DAILY_API_KEY}`
        }
      }
    );
  } catch (error: any) {
    console.error('Failed to delete room:', error.response?.data || error.message);
  }
};
*/
