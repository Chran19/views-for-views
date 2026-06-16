"use client";

import { useState, useRef } from "react";

interface ImageDropzoneProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  title?: string;
  subtitle?: string;
}

export default function ImageDropzone({ 
  onFileSelect, 
  accept = "image/jpeg, image/png, image/webp", 
  title = "Upload Image", 
  subtitle = "Click to browse or drag and drop an image file here." 
}: ImageDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        onFileSelect(file);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.type.startsWith("image/")) {
        onFileSelect(file);
      }
    }
  };

  return (
    <div 
      onClick={() => fileInputRef.current?.click()}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-3xl transition-colors cursor-pointer text-center group ${
        isDragging ? "border-primary bg-primary/10" : "border-primary/50 bg-primary/5 hover:bg-primary/10"
      }`}
    >
      <div className={`w-20 h-20 mb-6 rounded-full flex items-center justify-center transition-transform ${
        isDragging ? "bg-primary/20 text-primary scale-110" : "bg-primary/10 text-primary group-hover:scale-110"
      }`}>
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m8 17 4 4 4-4"/>
        </svg>
      </div>
      <h3 className="text-2xl font-bold text-foreground mb-2">{isDragging ? "Drop it here!" : title}</h3>
      <p className="text-muted-foreground max-w-sm">
        {subtitle}
      </p>
      <p className="text-xs font-bold text-success mt-4 uppercase tracking-widest px-3 py-1 bg-success/10 rounded-full">
        100% Private • Processed Locally
      </p>
      <input 
        type="file" 
        ref={fileInputRef}
        onChange={handleChange}
        accept={accept}
        className="hidden"
      />
    </div>
  );
}
