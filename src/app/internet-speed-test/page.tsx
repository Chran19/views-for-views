"use client";

import { useState, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function InternetSpeedTestPage() {
  const [status, setStatus] = useState<"IDLE" | "TESTING" | "FINISHED">("IDLE");
  const [downloadSpeed, setDownloadSpeed] = useState(0); // Mbps
  const [latency, setLatency] = useState(0); // ms
  const [progress, setProgress] = useState(0); // 0 to 100
  
  // To avoid caching, we append a timestamp
  // We use a ~5MB image from Wikipedia Commons that is hosted on a fast global CDN
  const TEST_FILE_URL = "https://upload.wikimedia.org/wikipedia/commons/4/47/PNG_transparency_demonstration_1.png"; 
  const FILE_SIZE_BYTES = 211000; // Actually it's 211KB, let's use a bigger one if needed, or just do it multiple times.
  // Actually, a better approach for pure static is to fetch a public domain 5MB image:
  const LARGE_FILE_URL = "https://upload.wikimedia.org/wikipedia/commons/3/3a/Cat03.jpg"; // Approx 2MB
  const LARGE_FILE_SIZE_BYTES = 2000000; // Rough estimate. We will use the actual loaded bytes if possible.
  
  const handleTest = async () => {
    if (status === "TESTING") return;
    setStatus("TESTING");
    setDownloadSpeed(0);
    setLatency(0);
    setProgress(0);

    try {
       // Step 1: Measure Ping (Latency) using a tiny fetch
       const pingStart = Date.now();
       await fetch("https://upload.wikimedia.org/favicon.ico", { mode: 'no-cors', cache: 'no-store' });
       const pingEnd = Date.now();
       setLatency(pingEnd - pingStart);
       setProgress(10);

       // Step 2: Measure Download Speed
       // We will download a 2MB image 3 times to get a good average
       let totalBytes = 0;
       let totalTimeMs = 0;
       
       const iterations = 3;
       
       for (let i = 0; i < iterations; i++) {
          const startTime = Date.now();
          
          const cacheBuster = `?cb=${Math.random()}`;
          const response = await fetch(LARGE_FILE_URL + cacheBuster);
          
          if (!response.body) throw new Error("No body");
          
          const reader = response.body.getReader();
          const contentLength = +(response.headers.get('Content-Length') || LARGE_FILE_SIZE_BYTES);
          
          let receivedLength = 0;
          
          while(true) {
             const {done, value} = await reader.read();
             
             if (done) {
                break;
             }
             
             receivedLength += value.length;
             totalBytes += value.length;
             
             const currentDuration = Date.now() - startTime;
             if (currentDuration > 0) {
                // Real time speed update for UI
                const currentBitsLoaded = receivedLength * 8;
                const currentSpeedBps = currentBitsLoaded / (currentDuration / 1000);
                const currentSpeedMbps = currentSpeedBps / (1024 * 1024);
                setDownloadSpeed(Number(currentSpeedMbps.toFixed(1)));
             }
             
             // Update progress bar
             const fileProgress = (receivedLength / contentLength) * 100;
             const overallProgress = 10 + (((i * 100) + fileProgress) / iterations) * 0.9;
             setProgress(Math.min(overallProgress, 99));
          }
          
          const endTime = Date.now();
          totalTimeMs += (endTime - startTime);
       }
       
       // Calculate final average
       const totalBits = totalBytes * 8;
       const speedBps = totalBits / (totalTimeMs / 1000);
       const speedMbps = speedBps / (1024 * 1024);
       
       setDownloadSpeed(Number(speedMbps.toFixed(1)));
       setProgress(100);
       setStatus("FINISHED");
       
    } catch (e) {
       console.error("Speed test failed:", e);
       // If CORS blocks it, we might fail. Wikimedia usually allows GET.
       setStatus("IDLE");
       alert("Speed test failed to connect to the test server. Please check your connection.");
    }
  };

  // SVG Speedometer Math
  // 0 Mbps = 0 deg, 100+ Mbps = 180 deg
  const maxSpeed = 100;
  const clampedSpeed = Math.min(downloadSpeed, maxSpeed);
  const rotation = (clampedSpeed / maxSpeed) * 180; // 0 to 180
  const transformStyle = `rotate(${rotation - 90}deg)`; // -90 is pointing left

  return (
    <ToolLayout
      title="Internet Speed Test"
      description="Check your exact download speed and latency (ping) instantly without installing any apps. 100% free and runs directly in your browser."
      slug="internet-speed-test"
      howToUse={[
        "Step 1: Make sure you are not downloading any large files in the background.",
        "Step 2: Click the 'Start Speed Test' button.",
        "Step 3: Wait a few seconds while our tool downloads sample payloads to calculate your bandwidth.",
        "Step 4: View your final Download Speed (in Megabits per second) and Ping Latency.",
        "Step 5: Compare the results to your ISP plan."
      ]}
      features={[
        "No Apps Required: Test your Wi-Fi or cellular speed directly in your web browser.",
        "Latency Detection: Calculates your Ping (response time) to ensure your connection is responsive.",
        "Beautiful Speedometer UI: Watch your speed ramp up in real-time with smooth SVG animations.",
        "100% Client-Side Payload: Connects to public global CDNs to accurately measure throughput.",
        "Works on Mobile: Fully responsive design lets you test 4G/5G speeds on your phone."
      ]}
      faqs={[
        {
          question: "What is a good download speed?",
          answer: "For general web browsing and HD streaming, 25 Mbps is considered good. For 4K streaming or multiple users in the same house, 100 Mbps or higher is recommended."
        },
        {
          question: "What is Ping / Latency?",
          answer: "Ping is the reaction time of your connection—how fast you get a response after you've sent out a request. A fast ping (under 50ms) means a more responsive connection, which is crucial for online gaming and video calls."
        },
        {
          question: "Why is my speed lower than what I pay for?",
          answer: "Wi-Fi interference, distance from the router, and network congestion can all lower your actual speed. For the most accurate result, plug your computer directly into your router using an Ethernet cable."
        }
      ]}
    >
      <div className="flex flex-col gap-10 max-w-4xl mx-auto w-full items-center">
        
        {/* Main Dashboard */}
        <div className="w-full bg-card p-8 sm:p-16 rounded-[40px] border border-border shadow-lg flex flex-col items-center justify-center relative overflow-hidden">
           
           {/* Speedometer Visual */}
           <div className="relative w-64 h-32 sm:w-80 sm:h-40 mb-8 overflow-hidden">
              {/* Speedometer Background Arc */}
              <svg viewBox="0 0 200 100" className="w-full h-full drop-shadow-xl">
                 <path d="M 10 100 A 90 90 0 0 1 190 100" fill="none" stroke="currentColor" className="text-surface" strokeWidth="15" strokeLinecap="round" />
                 
                 {/* Progress Arc */}
                 {status !== "IDLE" && (
                    <path 
                       d="M 10 100 A 90 90 0 0 1 190 100" 
                       fill="none" 
                       stroke="currentColor" 
                       className="text-[#0ea5e9] transition-all duration-300 ease-out" 
                       strokeWidth="15" 
                       strokeLinecap="round"
                       strokeDasharray="283"
                       strokeDashoffset={283 - (283 * (clampedSpeed / maxSpeed))}
                    />
                 )}
              </svg>
              
              {/* Needle */}
              <div 
                 className="absolute bottom-0 left-1/2 w-[4px] h-[90%] bg-primary origin-bottom rounded-full transition-transform duration-300 ease-out z-10 shadow-md"
                 style={{ transform: `translateX(-50%) ${transformStyle}` }}
              >
                 <div className="absolute -top-1 -left-1 w-3 h-3 bg-primary rounded-full"></div>
              </div>
              
              {/* Center Dot */}
              <div className="absolute bottom-0 left-1/2 w-8 h-8 bg-card border-4 border-primary rounded-full -translate-x-1/2 translate-y-1/2 z-20"></div>
           </div>

           {/* Live Speed Text */}
           <div className="flex flex-col items-center justify-center mb-8 h-24">
              {status === "IDLE" ? (
                 <h2 className="text-4xl font-black text-muted-foreground tracking-widest uppercase">Ready</h2>
              ) : (
                 <div className="flex flex-col items-center animate-in zoom-in duration-300">
                    <h2 className="text-6xl sm:text-7xl font-black text-foreground tracking-tight flex items-baseline gap-2">
                       {downloadSpeed} <span className="text-xl sm:text-2xl font-bold text-muted-foreground tracking-widest uppercase">Mbps</span>
                    </h2>
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#0ea5e9]">Download Speed</span>
                 </div>
              )}
           </div>

           {/* Metrics Grid */}
           <div className="w-full grid grid-cols-2 gap-4 max-w-sm mb-10">
              <div className="bg-surface border border-border p-4 rounded-3xl flex flex-col items-center justify-center gap-1 shadow-sm">
                 <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-success"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                    Ping
                 </span>
                 <span className="text-2xl font-black text-foreground">
                    {latency > 0 ? latency : '--'}<span className="text-xs text-muted-foreground ml-1">ms</span>
                 </span>
              </div>
              <div className="bg-surface border border-border p-4 rounded-3xl flex flex-col items-center justify-center gap-1 shadow-sm relative overflow-hidden">
                 <div className="absolute inset-0 bg-primary/10" style={{ width: `${progress}%`, transition: 'width 0.3s ease' }}></div>
                 <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1 relative z-10">
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0"/><path d="M12 8v4l3 3"/></svg>
                    Progress
                 </span>
                 <span className="text-2xl font-black text-foreground relative z-10">
                    {Math.round(progress)}<span className="text-xs text-muted-foreground ml-1">%</span>
                 </span>
              </div>
           </div>

           {/* Action Button */}
           <button 
             onClick={handleTest}
             disabled={status === "TESTING"}
             className="w-full sm:w-auto px-12 py-5 bg-primary text-primary-foreground text-2xl font-black uppercase tracking-widest rounded-3xl hover:bg-primary-hover hover:-translate-y-1 active:scale-95 transition-all shadow-[0_8px_0_0_rgba(0,0,0,0.2)] hover:shadow-[0_12px_0_0_rgba(0,0,0,0.2)] active:shadow-[0_0px_0_0_rgba(0,0,0,0.2)] active:translate-y-2 disabled:opacity-50 disabled:pointer-events-none"
           >
             {status === "TESTING" ? "Testing..." : status === "FINISHED" ? "Test Again" : "Start Speed Test"}
           </button>

        </div>

      </div>
    </ToolLayout>
  );
}
