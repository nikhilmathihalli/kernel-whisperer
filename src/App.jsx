import { useState } from 'react';
import ImageLab from './components/ImageLab';
import KernelEditor from './components/KernelEditor';
import TutorPanel from './components/TutorPanel';

function App() {
  const [kernel, setKernel] = useState([
    [0, 0, 0],
    [0, 1, 0],
    [0, 0, 0],
  ]);
  const [grayscale, setGrayscale] = useState(false);

  const handleKernelChange = (newKernel) => {
    setKernel(newKernel);
  };

  const handleTutorKernel = (tutorKernel) => {
    setKernel(tutorKernel);
  };

  return (
    <div className="h-screen bg-slate-900 p-2 overflow-hidden flex flex-col">
      <div className="max-w-[1920px] mx-auto w-full flex flex-col flex-1 min-h-0">
        {/* Header */}
        <div className="mb-2 text-center flex-shrink-0">
          <h1 className="text-2xl font-bold text-slate-100 mb-0.5">
            The Kernel Whisperer
          </h1>
          <p className="text-xs text-slate-400">
            Interactive Image Convolution Laboratory
          </p>
        </div>

        {/* Grayscale Toggle */}
        <div className="mb-2 flex justify-center flex-shrink-0">
          <button
            onClick={() => setGrayscale(!grayscale)}
            className={`px-3 py-1 text-xs rounded transition-colors border ${
              grayscale
                ? 'bg-slate-700 border-slate-600 text-slate-100'
                : 'bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {grayscale ? 'Grayscale Mode' : 'Color Mode'}
          </button>
        </div>

        {/* 3-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 flex-1 min-h-0">
          {/* Left Panel - Image Lab */}
          <div className="lg:col-span-1 h-full flex flex-col">
            <ImageLab
              kernel={kernel}
              grayscale={grayscale}
            />
          </div>

          {/* Center Panel - Kernel Editor */}
          <div className="lg:col-span-1 h-full flex flex-col">
            <KernelEditor
              kernel={kernel}
              onKernelChange={handleKernelChange}
            />
          </div>

          {/* Right Panel - Tutor */}
          <div className="lg:col-span-1 h-full flex flex-col">
            <TutorPanel onKernelReceived={handleTutorKernel} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

