import React, { useRef, useState, useEffect } from "react";
import { Play, Pause, Volume2, FastForward, Rewind } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "@headlessui/react";

interface AudioPlayerProps {
  audioUrl: string;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioUrl }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [audioName, setAudioName] = useState<string>("Audio file");
  
  useEffect(() => {
    if (audioUrl) {
      // Extract filename from URL if possible
      const urlParts = audioUrl.split('/');
      setAudioName(urlParts[urlParts.length - 1] || "Audio file");
    }
  }, [audioUrl]);

  useEffect(() => {
    if (audioRef.current) {
      const audio = audioRef.current;

      // Update current time during playback
      const updateTime = () => setCurrentTime(audio.currentTime);
      
      // Set duration once audio metadata is loaded
      const updateDuration = () => setDuration(audio.duration);
      
      // Handle playback ending
      const handleEnded = () => setIsPlaying(false);

      audio.addEventListener("timeupdate", updateTime);
      audio.addEventListener("loadedmetadata", updateDuration);
      audio.addEventListener("ended", handleEnded);

      return () => {
        audio.removeEventListener("timeupdate", updateTime);
        audio.removeEventListener("loadedmetadata", updateDuration);
        audio.removeEventListener("ended", handleEnded);
      };
    }
  }, [audioUrl]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play()
          .then(() => {
            setIsPlaying(true);
          })
          .catch((error) => {
            console.error("Failed to play audio:", error);
          });
      }
    }
  };

  const handleRewind = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 5);
    }
  };

  const handleFastForward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.min(
        duration,
        audioRef.current.currentTime + 5
      );
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const value = parseFloat(e.target.value);
      audioRef.current.currentTime = value;
      setCurrentTime(value);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const value = parseFloat(e.target.value);
      audioRef.current.volume = value;
      setVolume(value);
    }
  };

  // Format time from seconds to minutes:seconds
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60)
      .toString()
      .padStart(2, "0");
    return `${minutes}:${seconds}`;
  };

  return (
    <div className="relative bg-blue-50 rounded-lg mb-4">
      <audio ref={audioRef} src={audioUrl} />
      
      <div className="p-3 pb-0">
        <div className="text-sm font-medium text-gray-700 mb-1 truncate pr-8">
          {audioName}
        </div>
        
        <div className="w-full mb-2">
          <Input
            type="range"
            min="0"
            max={duration || 100}
            step="0.01"
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer"
          />
        </div>
        
        <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
          <span>{formatTime(currentTime)} / {formatTime(duration)}</span>
          
          <div className="flex items-center space-x-1">
            <Volume2 className="w-4 h-4" />
            <Input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={handleVolumeChange}
              className="w-16 h-1.5 bg-blue-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </div>
      
      <div className="flex justify-center p-2 border-t border-blue-100">
        <Button onClick={handleRewind} variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Rewind className="h-4 w-4" />
        </Button>
        
        <Button 
          onClick={togglePlay} 
          variant="default" 
          size="sm"
          className="h-8 w-8 mx-2 p-0 rounded-full bg-blue-600 hover:bg-blue-700"
        >
          {isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4 ml-0.5" />
          )}
        </Button>
        
        <Button onClick={handleFastForward} variant="ghost" size="sm" className="h-8 w-8 p-0">
          <FastForward className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default AudioPlayer;