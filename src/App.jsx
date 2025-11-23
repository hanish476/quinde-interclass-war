import { useEffect, useRef, useState } from "react";
import { Camera, Download, RotateCcw, X } from "lucide-react";

export default function ProfileCapture() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [isStreamReady, setIsStreamReady] = useState(false);
  const [flash, setFlash] = useState(false);

  // 1. Setup Camera
  useEffect(() => {
    let stream = null;

    async function setupCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 1280 }, // Request higher resolution for crispness
            height: { ideal: 720 },
          },
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            setIsStreamReady(true);
          };
        }
      } catch (error) {
        console.error("Camera error:", error);
        alert("Could not access camera. Please check permissions.");
      }
    }

    if (!imageUrl) {
      setupCamera();
    }

    // Cleanup function to stop camera when component unmounts or image is taken
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [imageUrl]);

  // 2. Capture & Crop Logic
  const captureImage = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return;

    // Flash Effect
    setFlash(true);
    setTimeout(() => setFlash(false), 150);

    const size = 800; // High resolution output
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    // Clean slate
    ctx.clearRect(0, 0, size, size);

    // 2a. Create Circular Clip
    ctx.save();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    // 2b. Smart Center Crop (Object-Fit: Cover logic)
    // This prevents the image from looking squashed
    const vWidth = video.videoWidth;
    const vHeight = video.videoHeight;
    const aspect = vWidth / vHeight;
    
    let drawWidth, drawHeight, startX, startY;

    if (aspect > 1) { 
      // Video is wider than square
      drawHeight = size;
      drawWidth = size * aspect;
      startX = -(drawWidth - size) / 2;
      startY = 0;
    } else {
      // Video is taller than square
      drawWidth = size;
      drawHeight = size / aspect;
      startX = 0;
      startY = -(drawHeight - size) / 2;
    }

    ctx.drawImage(video, startX, startY, drawWidth, drawHeight);
    ctx.restore();

    // 2c. Add a subtle inner border to the PNG (optional polish)
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, (size / 2) - 2, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.stroke();

    const dataUrl = canvas.toDataURL("image/png");
    setImageUrl(dataUrl);
  };

  const handleRetake = () => {
    setImageUrl(null);
    setIsStreamReady(false);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-6 font-sans selection:bg-teal-500 selection:text-white">
      
      {/* Header */}
      <div className="mb-8 text-center space-y-2">
        <h1 className="text-3xl font-light tracking-tight text-white">
          Profile <span className="text-teal-400 font-medium">Capture</span>
        </h1>
        <p className="text-zinc-400 text-sm">Align your face within the circle</p>
      </div>

      {/* Main Card Area */}
      <div className="relative bg-zinc-900/50 border border-zinc-800 p-8 rounded-3xl shadow-2xl backdrop-blur-sm max-w-md w-full flex flex-col items-center">
        
        {/* FLASH OVERLAY */}
        <div 
          className={`absolute inset-0 bg-white z-50 pointer-events-none transition-opacity duration-300 rounded-3xl ${flash ? 'opacity-100' : 'opacity-0'}`} 
        />

        {/* --- VIEW 1: CAMERA STREAM --- */}
        {!imageUrl && (
          <>
            <div className="relative w-72 h-72 mb-8 group">
              {/* Loading State */}
              {!isStreamReady && (
                <div className="absolute inset-0 flex items-center justify-center bg-zinc-900 rounded-full border-2 border-zinc-800 z-10">
                  <div className="w-8 h-8 border-t-2 border-teal-500 rounded-full animate-spin"></div>
                </div>
              )}
              
              {/* Video Feed */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover rounded-full border-4 border-zinc-800 shadow-inner transition-opacity duration-500 ${isStreamReady ? 'opacity-100' : 'opacity-0'}`}
              />

              {/* Guide Overlay (Visual Aid) */}
              <div className="absolute inset-0 rounded-full border border-teal-500/30 pointer-events-none shadow-[0_0_30px_rgba(20,184,166,0.2)]"></div>
              
              {/* Corner accents for "Tech" feel */}
              <div className="absolute -top-2 -left-2 w-6 h-6 border-t-2 border-l-2 border-teal-500 rounded-tl-lg"></div>
              <div className="absolute -top-2 -right-2 w-6 h-6 border-t-2 border-r-2 border-teal-500 rounded-tr-lg"></div>
              <div className="absolute -bottom-2 -left-2 w-6 h-6 border-b-2 border-l-2 border-teal-500 rounded-bl-lg"></div>
              <div className="absolute -bottom-2 -right-2 w-6 h-6 border-b-2 border-r-2 border-teal-500 rounded-br-lg"></div>
            </div>

            <button
              onClick={captureImage}
              disabled={!isStreamReady}
              className="group relative flex items-center justify-center w-16 h-16 bg-white rounded-full shadow-lg transition-all hover:scale-110 hover:shadow-teal-500/50 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="w-14 h-14 border-2 border-zinc-200 rounded-full group-hover:border-teal-500 transition-colors"></div>
              <Camera className="w-6 h-6 text-zinc-900 absolute" />
            </button>
          </>
        )}

        {/* --- VIEW 2: RESULT PREVIEW --- */}
        {imageUrl && (
          <div className="flex flex-col items-center w-full animate-in fade-in zoom-in duration-300">
            
            <div className="relative w-64 h-64 mb-8">
               <img
                src={imageUrl}
                alt="Captured Profile"
                className="w-full h-full rounded-full border-4 border-zinc-800 shadow-2xl object-cover"
              />
              {/* Success Checkmark Badge */}
              <div className="absolute bottom-2 right-2 bg-teal-500 text-zinc-950 p-2 rounded-full shadow-lg">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
              </div>
            </div>

            <div className="flex gap-4 w-full">
              <button
                onClick={handleRetake}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white transition-all font-medium"
              >
                <RotateCcw className="w-4 h-4" />
                Retake
              </button>
              
              <a
                href={imageUrl}
                download={`profile-pic-${Date.now()}.png`}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-teal-500 text-zinc-950 hover:bg-teal-400 transition-all font-bold shadow-lg shadow-teal-900/20"
              >
                <Download className="w-4 h-4" />
                Save
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Hidden Canvas for processing */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}