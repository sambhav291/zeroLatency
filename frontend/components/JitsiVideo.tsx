'use client';

import { useEffect, useRef } from 'react';

interface JitsiVideoProps {
  roomName: string;
  userName: string;
  onEndCall?: () => void;
}

/**
 * Jitsi Meet Video Component
 * Free, open-source video conferencing with no API keys required
 */
export default function JitsiVideo({ roomName, userName, onEndCall }: JitsiVideoProps) {
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const jitsiApiRef = useRef<any>(null);

  useEffect(() => {
    // Load Jitsi Meet API script
    if (typeof window !== 'undefined' && !window.JitsiMeetExternalAPI) {
      const script = document.createElement('script');
      script.src = 'https://meet.jit.si/external_api.js';
      script.async = true;
      script.onload = () => initializeJitsi();
      document.body.appendChild(script);
    } else if (window.JitsiMeetExternalAPI) {
      initializeJitsi();
    }

    return () => {
      // Cleanup Jitsi instance when component unmounts
      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose();
        jitsiApiRef.current = null;
      }
    };
  }, [roomName, userName]);

  const initializeJitsi = () => {
    if (!jitsiContainerRef.current || !window.JitsiMeetExternalAPI) return;

    const domain = 'meet.jit.si'; // Free Jitsi Meet server
    
    const options = {
      roomName: roomName,
      width: '100%',
      height: '100%',
      parentNode: jitsiContainerRef.current,
      userInfo: {
        displayName: userName
      },
      configOverwrite: {
        startWithAudioMuted: false,
        startWithVideoMuted: false,
        enableWelcomePage: false,
        prejoinPageEnabled: false, // Skip prejoin page
        disableDeepLinking: true
      },
      interfaceConfigOverwrite: {
        TOOLBAR_BUTTONS: [
          'microphone',
          'camera',
          'closedcaptions',
          'desktop',
          'fullscreen',
          'fodeviceselection',
          'hangup',
          'chat',
          'recording',
          'livestreaming',
          'etherpad',
          'sharedvideo',
          'settings',
          'raisehand',
          'videoquality',
          'filmstrip',
          'feedback',
          'stats',
          'shortcuts',
          'tileview',
          'download',
          'help',
          'mute-everyone'
        ],
        SHOW_JITSI_WATERMARK: false,
        SHOW_WATERMARK_FOR_GUESTS: false,
        DEFAULT_REMOTE_DISPLAY_NAME: 'Patient/Doctor',
        MOBILE_APP_PROMO: false
      }
    };

    jitsiApiRef.current = new window.JitsiMeetExternalAPI(domain, options);

    // Listen for video conference events
    jitsiApiRef.current.addEventListener('videoConferenceJoined', () => {
      console.log('✅ Joined video conference');
    });

    jitsiApiRef.current.addEventListener('videoConferenceLeft', () => {
      console.log('👋 Left video conference');
      if (onEndCall) {
        onEndCall();
      }
    });

    jitsiApiRef.current.addEventListener('readyToClose', () => {
      console.log('🔒 Ready to close');
      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose();
        jitsiApiRef.current = null;
      }
      if (onEndCall) {
        onEndCall();
      }
    });
  };

  return (
    <div className="w-full h-full relative bg-gray-900 rounded-lg overflow-hidden">
      <div ref={jitsiContainerRef} className="w-full h-full" />
    </div>
  );
}

// Type declaration for Jitsi API
declare global {
  interface Window {
    JitsiMeetExternalAPI: any;
  }
}
