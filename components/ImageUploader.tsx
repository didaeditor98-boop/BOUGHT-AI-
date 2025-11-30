import React, { useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { UploadedImage } from '../types';

interface ImageUploaderProps {
  label: string;
  images: UploadedImage[];
  onAddImages: (files: File[]) => void;
  onRemoveImage: (id: string) => void;
  multiple?: boolean;
  maxFiles?: number;
  accept?: string;
  helperText?: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
  label,
  images,
  onAddImages,
  onRemoveImage,
  multiple = false,
  maxFiles = 1,
  accept = "image/*",
  helperText
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddImages(Array.from(e.target.files));
      // Reset input so same file can be selected again if needed
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const showUploader = multiple || images.length < maxFiles;

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-slate-300 flex justify-between items-center">
        {label}
        <span className="text-xs text-slate-500 font-normal">
            {images.length} / {multiple ? '∞' : maxFiles}
        </span>
      </label>
      
      {showUploader && (
        <div 
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-slate-700 bg-slate-800/50 hover:bg-slate-800 hover:border-indigo-500 transition-colors rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer min-h-[120px]"
        >
          <Upload className="w-8 h-8 text-slate-400 mb-2" />
          <p className="text-sm text-slate-400 text-center">
            Click to upload {multiple ? 'images' : 'image'}
          </p>
          {helperText && <p className="text-xs text-slate-500 mt-1">{helperText}</p>}
          <input 
            type="file" 
            ref={inputRef} 
            className="hidden" 
            multiple={multiple} 
            accept={accept} 
            onChange={handleFileChange}
          />
        </div>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
          {images.map((img) => (
            <div key={img.id} className="relative group rounded-lg overflow-hidden aspect-square border border-slate-700">
              <img 
                src={img.previewUrl} 
                alt="Upload preview" 
                className="w-full h-full object-cover"
              />
              <button 
                onClick={() => onRemoveImage(img.id)}
                className="absolute top-1 right-1 bg-black/60 hover:bg-red-500/90 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-1 text-[10px] text-white truncate px-2">
                {img.file.name}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
