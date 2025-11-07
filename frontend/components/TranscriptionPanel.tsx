interface TranscriptionPanelProps {
  transcript: string;
  isLive?: boolean;
}

export default function TranscriptionPanel({ transcript, isLive = false }: TranscriptionPanelProps) {
  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow border border-gray-200">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Live Transcription</h3>
        {isLive && (
          <span className="flex items-center text-xs text-red-600">
            <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse mr-2"></span>
            LIVE
          </span>
        )}
      </div>

      {/* Transcript */}
      <div className="flex-1 overflow-y-auto p-4">
        {transcript ? (
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
            {transcript}
          </p>
        ) : (
          <div className="text-center text-gray-500 text-sm mt-8">
            <div className="mb-4">
              <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </div>
            <p>Transcription will appear here during the consultation.</p>
            <p className="text-xs mt-2">(Demo mode - AI transcription simulated)</p>
          </div>
        )}
      </div>
    </div>
  );
}
