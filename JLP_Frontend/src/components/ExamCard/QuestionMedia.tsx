import { ImageIcon, Volume2 } from "lucide-react";
import { useState } from "react";
import AudioPlayer from "../QuestionBank/AudioPlayer";

export const QuestionMedia = ({ audioUrl, imageUrl }: { audioUrl: string | null, imageUrl: string | null }) => {
    const [audioError] = useState(false);
    const [imageError, setImageError] = useState(false);
    
    if (!audioUrl && !imageUrl) return null;
  
    console.log("Audio URL:", audioUrl);
    console.log("Image URL:", imageUrl);
    return (
      <div className="my-4 space-y-4">
        {audioUrl && !audioError && (
          <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
            <div className="flex items-center gap-2 text-gray-600 text-sm mb-2">
              <Volume2 className="h-4 w-4" />
              <span>Question Audio</span>
            </div>
            {/* <audio 
              key={audioUrl} // force re-render when url changes
              className="w-full"
              controls
              src={audioUrl}
              crossOrigin="anonymous"
              onError={() => setAudioError(true)}
            >
              Your browser does not support the audio element.
            </audio> */}
            <AudioPlayer audioUrl={audioUrl} />
          </div>
        )}
  
        {imageUrl && !imageError && (
          <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
            <div className="flex items-center gap-2 text-gray-600 text-sm mb-2">
              <ImageIcon className="h-4 w-4" />
              <span>Question Image</span>
            </div>
            <div className="relative">
              <img 
                src={imageUrl} 
                alt="Question visual" 
                className="max-w-full rounded-md mx-auto max-h-[300px] object-contain"
                onError={() => setImageError(true)}
              />
            </div>
          </div>
        )}
      </div>
    );
  };