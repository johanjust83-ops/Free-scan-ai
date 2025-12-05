import React, { useRef, useState, useEffect } from 'react';
import { Camera, ScanBarcode, Upload, X, Loader2, Image as ImageIcon, RefreshCcw, Check, RotateCcw } from 'lucide-react';
import { analyzeFoodImage } from '../services/geminiService';
import { getCurrentUser } from '../services/authService';
import { MealLog } from '../types';

interface ScannerProps {
  onScanComplete: (data: MealLog) => void;
  onCancel: () => void;
}

const Scanner: React.FC<ScannerProps> = ({ onScanComplete, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [mode, setMode] = useState<'meal' | 'barcode'>('meal');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    // Only start camera if we don't have a captured image
    if (!capturedImage) {
      startCamera();
    }
    return () => {
      stopCamera();
    };
  }, [capturedImage]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const constraints = { 
        video: { 
          facingMode: 'environment', // Use back camera
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        } 
      };
      
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setCameraError("Impossible d'accéder à la caméra direct. Utilisez l'importation.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Match canvas size to video stream
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const context = canvas.getContext('2d');
    if (context) {
      // Draw current video frame to canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert to base64
      const base64 = canvas.toDataURL('image/jpeg', 0.8);
      
      // Stop camera and show preview
      stopCamera();
      setCapturedImage(base64);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    // Camera will restart via useEffect
  };

  const handleConfirm = () => {
    if (capturedImage) {
      processImage(capturedImage);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const base64 = await convertToBase64(file);
      stopCamera();
      setCapturedImage(base64);
    } catch (error) {
      alert("Erreur lors de l'importation.");
    }
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const processImage = async (base64: string) => {
    setIsAnalyzing(true);

    try {
      const base64Data = base64.split(',')[1];
      const analysis = await analyzeFoodImage(base64Data, mode);
      
      const user = getCurrentUser();
      
      const newLog: MealLog = {
        ...analysis,
        id: Date.now().toString(),
        userId: user ? user.id : 'anonymous',
        timestamp: Date.now(),
        imageUrl: base64,
        type: mode === 'meal' ? 'scan_meal' : 'scan_barcode'
      };

      onScanComplete(newLog);
    } catch (error) {
      console.error(error);
      alert("Erreur lors de l'analyse. Veuillez réessayer.");
      setIsAnalyzing(false);
      setCapturedImage(null); // Go back to camera
    }
  };

  if (isAnalyzing) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-in fade-in bg-white dark:bg-gray-900">
        <Loader2 className="w-16 h-16 text-brand-500 animate-spin mb-4" />
        <h3 className="text-xl font-bold mb-2 dark:text-white">Analyse en cours...</h3>
        <p className="text-gray-500 dark:text-gray-400">
          L'IA examine votre {mode === 'meal' ? 'plat' : 'produit'}...
        </p>
      </div>
    );
  }

  // PREVIEW MODE
  if (capturedImage) {
    return (
      <div className="flex flex-col h-full bg-black relative animate-in fade-in">
        <img 
          src={capturedImage} 
          alt="Preview" 
          className="w-full h-full object-contain bg-black" 
        />
        
        {/* Overlay Controls for Preview */}
        <div className="absolute inset-x-0 bottom-0 p-8 pb-12 bg-gradient-to-t from-black/90 to-transparent flex flex-col items-center">
            <h3 className="text-white font-medium mb-6 text-lg">Photo correcte ?</h3>
            
            <div className="flex gap-6 w-full max-w-xs">
                <button 
                  onClick={handleRetake}
                  className="flex-1 bg-gray-700/80 backdrop-blur text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-transform"
                >
                   <RotateCcw size={20} /> Refaire
                </button>
                
                <button 
                  onClick={handleConfirm}
                  className="flex-1 bg-brand-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,197,94,0.4)] active:scale-95 transition-transform"
                >
                   <Check size={20} /> Utiliser
                </button>
            </div>
        </div>

        <button 
           onClick={handleRetake} 
           className="absolute top-4 right-4 p-2 bg-black/30 backdrop-blur-md rounded-full text-white border border-white/10"
        >
          <X size={24} />
        </button>
      </div>
    );
  }

  // CAMERA MODE
  return (
    <div className="flex flex-col h-full bg-black relative overflow-hidden">
       {/* Hidden Canvas for Capture */}
       <canvas ref={canvasRef} className="hidden" />

       {/* Camera View */}
       <div className="absolute inset-0 z-0 bg-black flex items-center justify-center">
          {cameraError ? (
             <div className="text-white text-center p-6">
                <p className="mb-4 text-red-400">{cameraError}</p>
                <button 
                   onClick={startCamera}
                   className="flex items-center gap-2 mx-auto bg-gray-800 px-4 py-2 rounded-full text-sm"
                >
                   <RefreshCcw size={16} /> Réessayer
                </button>
             </div>
          ) : (
             <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-cover"
             />
          )}
       </div>

       {/* Top Overlay */}
       <div className="relative z-10 flex justify-between items-center p-4 pt- safe-top">
          <div className="bg-black/30 backdrop-blur-md rounded-full px-4 py-1 text-white text-sm font-medium border border-white/10">
             {mode === 'meal' ? 'Scanner Repas' : 'Scanner Code-barre'}
          </div>
          <button onClick={onCancel} className="p-2 bg-black/30 backdrop-blur-md rounded-full text-white border border-white/10">
            <X size={24} />
          </button>
       </div>

       {/* Guide Overlay (Optional visual guide) */}
       <div className="relative z-0 flex-1 flex items-center justify-center pointer-events-none">
          <div className={`border-2 border-white/30 rounded-3xl w-64 h-64 ${mode === 'barcode' ? 'h-32' : ''} transition-all duration-300 relative`}>
              <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-brand-500 rounded-tl-xl -mt-0.5 -ml-0.5"></div>
              <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-brand-500 rounded-tr-xl -mt-0.5 -mr-0.5"></div>
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-brand-500 rounded-bl-xl -mb-0.5 -ml-0.5"></div>
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-brand-500 rounded-br-xl -mb-0.5 -mr-0.5"></div>
          </div>
       </div>

       {/* Bottom Controls */}
       <div className="relative z-10 p-6 pb-safe-bottom bg-gradient-to-t from-black/80 to-transparent">
          {/* Mode Selector */}
          <div className="flex justify-center mb-8">
             <div className="bg-black/40 backdrop-blur-md p-1 rounded-full flex border border-white/10">
                <button 
                  onClick={() => setMode('meal')}
                  className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
                    mode === 'meal' ? 'bg-white text-black shadow-sm' : 'text-gray-300'
                  }`}
                >
                  Repas
                </button>
                <button 
                  onClick={() => setMode('barcode')}
                  className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
                    mode === 'barcode' ? 'bg-white text-black shadow-sm' : 'text-gray-300'
                  }`}
                >
                  Code-barre
                </button>
             </div>
          </div>

          <div className="flex items-center justify-between px-6">
             {/* Gallery Button */}
             <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-4 rounded-full bg-gray-800/80 text-white backdrop-blur-sm border border-white/10 active:scale-95 transition-transform"
             >
                <ImageIcon size={24} />
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />
             </button>

             {/* Shutter Button */}
             <button 
                onClick={handleCapture}
                disabled={!!cameraError}
                className={`w-20 h-20 rounded-full border-4 border-white flex items-center justify-center mb-2 active:scale-95 transition-transform ${cameraError ? 'opacity-50 grayscale' : 'shadow-[0_0_20px_rgba(34,197,94,0.5)]'}`}
             >
                <div className="w-16 h-16 bg-white rounded-full"></div>
             </button>

             {/* Spacer for centering */}
             <div className="w-14"></div>
          </div>
          
          <p className="text-center text-gray-400 text-xs mt-4">
             {mode === 'meal' ? "Cadrez votre assiette" : "Cadrez le code-barre"}
          </p>
       </div>
    </div>
  );
};

export default Scanner;