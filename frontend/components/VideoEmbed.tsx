interface VideoEmbedProps {
  roomUrl: string;
  onEnd?: () => void;
}

export default function VideoEmbed({ roomUrl, onEnd }: VideoEmbedProps) {
  return (
    <div className="bg-gray-900 rounded-lg overflow-hidden shadow-lg h-full flex flex-col">
      {/* Video Area */}
      <div className="flex-1 relative">
        <iframe
          src={roomUrl}
          allow="camera; microphone; fullscreen; display-capture"
          className="w-full h-full border-0"
          title="Video Consultation"
        />
      </div>

      {/* Controls */}
      {onEnd && (
        <div className="bg-gray-800 px-4 py-3 flex justify-center space-x-4">
          <button
            onClick={onEnd}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
          >
            End Consultation
          </button>
        </div>
      )}
    </div>
  );
}
