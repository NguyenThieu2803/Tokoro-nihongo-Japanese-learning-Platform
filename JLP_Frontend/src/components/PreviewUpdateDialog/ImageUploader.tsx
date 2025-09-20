import React, { useState } from 'react';
import { Button } from '../ui/button';
import { UploadCloud, Trash2, Maximize2, X } from 'lucide-react';

interface ImageUploaderProps {
  image: string | null;
  onUpload: (file: File) => void;
  onRemove: () => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ image, onUpload, onRemove }) => {
  const [fullScreenView, setFullScreenView] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUpload(e.target.files[0]);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-gray-700">Image</label>
        {!image && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => document.getElementById('image-upload')?.click()}
            className="flex items-center gap-1"
          >
            <UploadCloud className="h-4 w-4 mr-1" />
            Upload Image
          </Button>
        )}
      </div>

      <input
        id="image-upload"
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {image && (
        <div className="relative rounded-lg overflow-hidden border border-gray-200">
          {/* Image Container with improved styling */}
          <div className="relative bg-gray-50 flex justify-center p-2">
            <img
              src={image}
              alt="Question Image"
              className="max-h-80 object-contain rounded-md"
            />

            {/* Controls overlay */}
            <div className="absolute top-2 right-2 flex gap-2">
              <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8 rounded-full bg-white bg-opacity-70 hover:bg-opacity-100 shadow-sm"
                onClick={() => setFullScreenView(true)}
              >
                <Maximize2 className="h-4 w-4" />
              </Button>
              <Button
                variant="destructive"
                size="icon"
                className="h-8 w-8 rounded-full bg-white bg-opacity-70 hover:bg-opacity-100 shadow-sm"
                onClick={onRemove}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Full screen image overlay */}
      {fullScreenView && (
        <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-8">
          <div className="relative max-w-full max-h-full">
            <img
              src={image || ''}
              alt="Full Screen Preview"
              className="max-w-full max-h-full object-contain"
            />
            <Button
              variant="secondary"
              size="icon"
              className="absolute top-4 right-4 h-10 w-10 rounded-full bg-black bg-opacity-50 hover:bg-opacity-70"
              onClick={() => setFullScreenView(false)}
            >
              <X className="h-6 w-6 text-white" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
