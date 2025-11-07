/**
 * Video Room Service - Jitsi Meet Integration (100% FREE)
 * No API key needed - uses public Jitsi infrastructure
 */

interface VideoRoom {
  name: string;
  url: string;
  privacy: string;
}

/**
 * Creates a Jitsi Meet video room
 * Jitsi is free, open-source, and doesn't require API keys
 */
export const createVideoRoom = async (appointmentId: string): Promise<VideoRoom> => {
  // Generate unique room name using appointment ID
  const roomName = `telecare-${appointmentId}`;
  
  // Use public Jitsi Meet server (free, no limits for reasonable use)
  // Alternative: 8x8.vc (also free) or self-host Jitsi for production
  const jitsiDomain = 'meet.jit.si';
  
  const room: VideoRoom = {
    name: roomName,
    url: `https://${jitsiDomain}/${roomName}`,
    privacy: 'private'
  };

  console.log(`✅ Created Jitsi video room: ${room.url}`);
  
  return room;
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
