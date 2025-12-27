import React, { useEffect, useRef, useState } from 'react';
import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import useStore from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { initSession, logEvent } from '../utils/api';

const HandTracker = ({ onReady }) => {
  const videoRef = useRef(null);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("Initializing Vision Engine...");
  const [error, setError] = useState(null);
  
  // Hold the stream temporarily until the video element is mounted
  const streamRef = useRef(null);
  
  // Debounce analytics
  const lastLogTime = useRef(0);

  const { setRotation, setScale, setExploding } = useStore();
  const lastVideoTime = useRef(-1);
  const requestRef = useRef();
  const landmarkerRef = useRef(null);
  
  // Setup MediaPipe
  useEffect(() => {
    const setupHandLandmarker = async () => {
      try {
        setStatus("Loading WASM binaries...");
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        
        setStatus("Loading Hand Model...");
        landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        
        setStatus("Ready");
        setLoading(false);
      } catch (error) {
        console.error("Error loading MediaPipe:", error);
        setError(`Failed to load vision engine: ${error.message}`);
        setLoading(false);
      }
    };
    setupHandLandmarker();
  }, []);

  const enableCam = async () => {
    if (loading) return;
    
    if (!landmarkerRef.current) {
        setError("Vision engine not ready. Please reload.");
        return;
    }

    setStatus("Requesting Camera Access...");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream; 
      setPermissionGranted(true); 
      setStatus("Tracking Active");
      
      // Init Backend Session
      initSession();
      
      if(onReady) onReady();
    } catch (err) {
      console.error("Camera denied:", err);
      setError("Camera access denied. Please allow camera access.");
    }
  };

  // Attach stream to video element once it mounts
  useEffect(() => {
      if (permissionGranted && videoRef.current && streamRef.current) {
          videoRef.current.srcObject = streamRef.current;
          videoRef.current.addEventListener('loadeddata', predictWebcam);
      }
  }, [permissionGranted]);

  const predictWebcam = () => {
    if (!landmarkerRef.current || !videoRef.current) return;

    const video = videoRef.current;
    if (video.currentTime !== lastVideoTime.current) {
      lastVideoTime.current = video.currentTime;
      
      try {
          const results = landmarkerRef.current.detectForVideo(video, performance.now());
          
          if (results.landmarks && results.landmarks.length > 0) {
            const landmarks = results.landmarks[0];
            processGestures(landmarks);
          }
      } catch (e) {
          console.error("Detection error:", e);
      }
    }
    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  const processGestures = (landmarks) => {
    // 1. Rotation (Palm Center)
    const palmX = landmarks[9].x; 
    const palmY = landmarks[9].y;

    const rotY = (palmX - 0.5) * Math.PI * 3; 
    const rotX = (palmY - 0.5) * Math.PI; 
    
    setRotation([rotX, rotY, 0]);

    // 2. Zoom (Pinch: Thumb Tip 4 - Index Tip 8)
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const distance = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);
    
    const zoomFactor = Math.max(0.5, Math.min(2.5, (distance / 0.15) * 1.5));
    setScale(zoomFactor);

    // 3. Explode (Open Palm)
    const wrist = landmarks[0];
    const tips = [8, 12, 16, 20];
    const isSpread = tips.every(idx => {
      const d = Math.hypot(landmarks[idx].x - wrist.x, landmarks[idx].y - wrist.y);
      return d > 0.3; 
    });

    // Logging Logic (Debounced)
    const now = Date.now();
    if (now - lastLogTime.current > 2000) { // Log every 2s max
        if (isSpread) {
            logEvent('gesture', 'explode');
            lastLogTime.current = now;
        } else if (distance < 0.05) {
             logEvent('gesture', 'pinch');
             lastLogTime.current = now;
        }
    }

    if (isSpread) {
        setExploding(true);
    } else {
        setExploding(false);
    }
  };

  useEffect(() => {
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  return (
    <>
       {/* Small Video Feed - Only visible when permission granted */}
       <AnimatePresence>
         {permissionGranted && (
           <div className="fixed z-50 bottom-5 right-5 pointer-events-none">
            <motion.div 
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative overflow-hidden rounded-full border-2 border-white/20 shadow-2xl w-32 h-32 md:w-48 md:h-48 backdrop-blur-sm bg-black/50"
            >
                <video 
                ref={videoRef}
                autoPlay 
                playsInline
                muted
                className="absolute w-full h-full object-cover transform -scale-x-100" 
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-[10px] text-white/50 font-mono">VISION FEED</div>
                </div>
            </motion.div>
           </div>
         )}
       </AnimatePresence>

       {/* Start Button Overlay - Hides when permission granted */}
       {!permissionGranted && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/80 z-[60] pointer-events-auto backdrop-blur-md">
            <div className="text-center max-w-md p-6">
                <h1 className="text-4xl font-bold text-white mb-2 tracking-tighter">Immersive 3D</h1>
                <p className="text-gray-400 mb-8">Gesture Controlled Viewer</p>
                
                {error ? (
                    <div className="text-red-400 mb-4 font-mono text-sm bg-red-900/20 p-4 rounded">
                        {error}
                        <button 
                            onClick={() => window.location.reload()}
                            className="block mx-auto mt-4 px-4 py-2 bg-white/10 hover:bg-white/20 rounded text-white"
                        >
                            Reload
                        </button>
                    </div>
                ) : (
                    <>
                        <button 
                        onClick={enableCam}
                        disabled={loading}
                        className={`px-8 py-3 rounded-full font-medium transition-all shadow-[0_0_40px_-10px_rgba(255,255,255,0.5)] 
                            ${loading 
                                ? 'bg-neutral-800 text-neutral-500 cursor-wait' 
                                : 'bg-white text-black hover:scale-105 hover:bg-neutral-200'}`}
                        >
                        {loading ? 'Initializing...' : 'Start Experience'}
                        </button>
                        <p className="text-xs text-gray-600 mt-4 font-mono">
                            {status}
                        </p>
                    </>
                )}
            </div>
          </div>
       )}
    </>
  );
};

export default HandTracker;
