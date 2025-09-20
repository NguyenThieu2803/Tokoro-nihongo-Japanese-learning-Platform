import { useEffect, useState } from "react";
import { Music } from "lucide-react";
import { Input } from "../ui/input";
import AudioPlayer from "../QuestionBank/AudioPlayer";

interface Props {
  audio: string | null;
  onUpload: (file: File) => void;
  onRemove: () => void;
}

const AudioUploader: React.FC<Props> = ({ audio, onUpload, onRemove }) => {
  const [preview, setPreview] = useState<string | null>(audio);

  useEffect(() => {
    setPreview(audio);
  }, [audio]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
      onUpload(file);
    }
  };

  const handleRemove = () => {
    if (preview?.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }
    setPreview(null);
    onRemove();
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-gray-700 block">
        Audio File
      </label>

      {!preview ? (
        <div className="border-2 border-dashed rounded-lg p-4 text-center bg-gray-50">
          <div className="flex flex-col items-center justify-center py-3">
            <Music className="h-8 w-8 text-gray-400 mb-2" />
            <p className="text-sm text-gray-500 mb-3">
              Upload an audio file for this question
            </p>
            <Input
              type="file"
              accept="audio/*"
              onChange={handleFileChange}
              className="max-w-xs"
            />
          </div>
        </div>
      ) : (
        <div className="rounded-lg overflow-hidden border bg-gray-50 p-4 relative">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-medium">Audio Preview</span>
            <button
              type="button"
              onClick={handleRemove}
              className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
              title="Remove audio"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6L6 18M6 6l12 12"></path>
              </svg>
            </button>
          </div>
          {preview && <AudioPlayer audioUrl={preview} />}
        </div>
      )}
    </div>
  );
};

export default AudioUploader;
