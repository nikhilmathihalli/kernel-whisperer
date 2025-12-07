import { useState, useRef, useEffect } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { convolveImageData } from '../lib/convolution';
import { sessionLogger } from '../lib/sessionLogger';

export default function ImageLab({ kernel, grayscale, onImageDataChange }) {
  const [imageSrc, setImageSrc] = useState(null);
  const [imageData, setImageData] = useState(null);
  const canvasRef = useRef(null);
  const hiddenCanvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // Create default placeholder image
  const createPlaceholder = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    // Create a grayscale grid pattern
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const value = ((x ^ y) & 0x10) ? 200 : 100;
        ctx.fillStyle = `rgb(${value}, ${value}, ${value})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    
    return canvas.toDataURL();
  };

  // Load image to canvas and extract ImageData
  const loadImageToCanvas = (src) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const hiddenCanvas = hiddenCanvasRef.current;
      const ctx = hiddenCanvas.getContext('2d');
      
      // Set canvas size to match image
      hiddenCanvas.width = img.width;
      hiddenCanvas.height = img.height;
      
      // Draw image to hidden canvas
      ctx.drawImage(img, 0, 0);
      
      // Get ImageData
      const data = ctx.getImageData(0, 0, img.width, img.height);
      setImageData(data);
      if (onImageDataChange) {
        onImageDataChange(data);
      }
    };
    img.src = src;
  };

  // Initialize with placeholder
  useEffect(() => {
    if (!imageSrc) {
      const placeholder = createPlaceholder();
      setImageSrc(placeholder);
      loadImageToCanvas(placeholder);
    }
  }, []);

  // Handle file upload
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const src = event.target.result;
        setImageSrc(src);
        loadImageToCanvas(src);
        // Log image upload
        sessionLogger.logInteraction('image_upload', {
          filename: file.name,
          type: file.type,
          size: file.size,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Apply convolution when kernel or grayscale changes
  useEffect(() => {
    if (!imageData || !kernel) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = imageData.width;
    canvas.height = imageData.height;

    const convolved = convolveImageData(imageData, kernel, { grayscale });
    ctx.putImageData(convolved, 0, 0);
  }, [imageData, kernel, grayscale]);

  return (
    <div className="flex flex-col h-full bg-slate-800 rounded-lg p-2 border border-slate-700">
      <div className="flex items-center gap-2 mb-2">
        <ImageIcon className="w-5 h-5 text-blue-400" />
        <h2 className="text-xl font-semibold text-slate-100">The Lab</h2>
      </div>

      <div className="flex-1 flex flex-col gap-2">
        {/* Upload button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors border border-slate-600"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Image</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />

        {/* Canvas display */}
        <div className="flex-1 flex items-center justify-center bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
          <canvas
            ref={canvasRef}
            className="max-w-full max-h-full object-contain"
          />
        </div>

        {/* Hidden canvas for image processing */}
        <canvas ref={hiddenCanvasRef} className="hidden" />
      </div>
    </div>
  );
}

