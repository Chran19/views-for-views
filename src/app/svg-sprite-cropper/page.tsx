"use client";

import { useState, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import ImageDropzone from "@/components/ImageDropzone";
import JSZip from "jszip";
import { Download, X } from "lucide-react";

type Box = { id: string; x: number; y: number; w: number; h: number };
type ResizeHandle = 'nw' | 'ne' | 'sw' | 'se';

const removeBackgroundFromSvg = (svgString: string) => {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, "image/svg+xml");
    
    // Heuristic 1: Remove any <rect> that is 100% width/height
    const rects = doc.querySelectorAll('rect');
    let removed = false;
    rects.forEach(r => {
      const w = r.getAttribute('width');
      const h = r.getAttribute('height');
      if (w === '100%' || h === '100%') {
        r.remove();
        removed = true;
      }
    });

    // Heuristic 2: If no 100% rects found, remove the very first <rect> or <path> assuming it's the background layer
    if (!removed) {
      const firstRect = doc.querySelector('rect');
      if (firstRect) {
         firstRect.remove();
      } else {
         const firstPath = doc.querySelector('path');
         if (firstPath) firstPath.remove();
      }
    }

    return new XMLSerializer().serializeToString(doc.documentElement);
  } catch(e) {
    console.error("Failed to parse and remove background", e);
    return svgString;
  }
};

export default function SvgSpriteCropperPage() {
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState("");
  const imgRef = useRef<HTMLImageElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [originalSvgText, setOriginalSvgText] = useState("");
  const [processedSvgText, setProcessedSvgText] = useState("");
  const [aspect, setAspect] = useState<number | undefined>(undefined);
  const [removeBg, setRemoveBg] = useState(false);

  // Multi-crop state
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [activeBoxId, setActiveBoxId] = useState<string | null>(null);
  const [imgSize, setImgSize] = useState({ w: 0, h: 0 });

  // Interaction state
  const [dragMode, setDragMode] = useState<"move" | "resize" | "draw" | null>(null);
  const [resizeHandle, setResizeHandle] = useState<ResizeHandle | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dragBoxStart, setDragBoxStart] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const [drawStart, setDrawStart] = useState({ x: 0, y: 0 });

  const activeBox = boxes.find(b => b.id === activeBoxId);

  const handleFileSelect = (selectedFile: File) => {
    if (selectedFile.type !== "image/svg+xml" && !selectedFile.name.endsWith(".svg")) {
      alert("Please upload an SVG file.");
      return;
    }
    setFile(selectedFile);
    setBoxes([]);
    setActiveBoxId(null);
    setRemoveBg(false);
    
    const textReader = new FileReader();
    textReader.addEventListener("load", () => {
      const text = textReader.result?.toString() || "";
      setOriginalSvgText(text);
      setProcessedSvgText(text);
      
      const blob = new Blob([text], { type: "image/svg+xml" });
      setImgSrc(URL.createObjectURL(blob));
    });
    textReader.readAsText(selectedFile);
  };

  useEffect(() => {
    if (!originalSvgText) return;
    let newText = originalSvgText;
    if (removeBg) {
      newText = removeBackgroundFromSvg(originalSvgText);
    }
    setProcessedSvgText(newText);
    const blob = new Blob([newText], { type: "image/svg+xml" });
    setImgSrc(URL.createObjectURL(blob));
  }, [removeBg, originalSvgText]);

  const handleImageLoad = () => {
    if (imgRef.current) {
      setImgSize({
        w: imgRef.current.naturalWidth || 300,
        h: imgRef.current.naturalHeight || 150
      });
    }
  };

  // Generate live preview for the ACTIVE box
  useEffect(() => {
    if (!activeBox || !previewCanvasRef.current || !imgRef.current) return;

    const image = imgRef.current;
    const canvas = previewCanvasRef.current;
    
    if (activeBox.w <= 0 || activeBox.h <= 0) return;

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const pixelRatio = window.devicePixelRatio;

    canvas.width = activeBox.w * pixelRatio;
    canvas.height = activeBox.h * pixelRatio;

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.imageSmoothingQuality = "high";

    ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear previous if transparent

    ctx.drawImage(
      image,
      activeBox.x,
      activeBox.y,
      activeBox.w,
      activeBox.h,
      0,
      0,
      activeBox.w,
      activeBox.h
    );
  }, [activeBox, boxes, imgSrc]); // update when imgSrc changes (bg removed)

  // Handle pointer events for drawing/resizing/moving
  const getSvgPoint = (e: React.PointerEvent) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const pt = svgRef.current.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svgRef.current.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    return pt.matrixTransform(ctm.inverse());
  };

  const onSvgPointerDown = (e: React.PointerEvent) => {
    // If they click exactly on the SVG background (not a box)
    if (e.target === svgRef.current) {
      e.preventDefault();
      const pt = getSvgPoint(e);
      
      const newBoxId = `box-${Date.now()}`;
      const newBox = { id: newBoxId, x: pt.x, y: pt.y, w: 0, h: 0 };
      
      setBoxes(prev => [...prev, newBox]);
      setActiveBoxId(newBoxId);
      setDragMode("draw");
      setDrawStart({ x: pt.x, y: pt.y });
      
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const onMovePointerDown = (e: React.PointerEvent, box: Box) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveBoxId(box.id);
    setDragMode("move");
    const pt = getSvgPoint(e);
    setDragStart({ x: pt.x, y: pt.y });
    setDragBoxStart({ x: box.x, y: box.y, w: box.w, h: box.h });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onResizePointerDown = (e: React.PointerEvent, box: Box, handle: ResizeHandle) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveBoxId(box.id);
    setDragMode("resize");
    setResizeHandle(handle);
    const pt = getSvgPoint(e);
    setDragStart({ x: pt.x, y: pt.y });
    setDragBoxStart({ x: box.x, y: box.y, w: box.w, h: box.h });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!activeBoxId || !dragMode) return;
    const pt = getSvgPoint(e);
    const dx = pt.x - dragStart.x;
    const dy = pt.y - dragStart.y;
    
    setBoxes(prev => prev.map(b => {
      if (b.id !== activeBoxId) return b;
      
      if (dragMode === "move") {
        return { ...b, x: dragBoxStart.x + dx, y: dragBoxStart.y + dy };
      } 
      
      if (dragMode === "resize" && resizeHandle) {
        let { x, y, w, h } = dragBoxStart;
        
        if (resizeHandle.includes('e')) w = dragBoxStart.w + dx;
        if (resizeHandle.includes('s')) h = dragBoxStart.h + dy;
        if (resizeHandle.includes('w')) { w = dragBoxStart.w - dx; x = dragBoxStart.x + dx; }
        if (resizeHandle.includes('n')) { h = dragBoxStart.h - dy; y = dragBoxStart.y + dy; }

        if (aspect) {
          h = w / aspect;
          if (resizeHandle.includes('n')) { y = dragBoxStart.y + dragBoxStart.h - h; }
        }

        if (w < 5) { w = 5; if (resizeHandle.includes('w')) x = dragBoxStart.x + dragBoxStart.w - 5; }
        if (h < 5) { h = 5; if (resizeHandle.includes('n')) y = dragBoxStart.y + dragBoxStart.h - 5; }

        return { ...b, x, y, w, h };
      }

      if (dragMode === "draw") {
        let newW = Math.abs(pt.x - drawStart.x);
        let newH = Math.abs(pt.y - drawStart.y);
        let newX = Math.min(drawStart.x, pt.x);
        let newY = Math.min(drawStart.y, pt.y);

        if (aspect) {
           newH = newW / aspect;
           if (pt.y < drawStart.y) newY = drawStart.y - newH;
        }

        return { ...b, x: newX, y: newY, w: newW, h: newH };
      }
      return b;
    }));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (dragMode) {
      if (dragMode === "draw" && activeBoxId) {
        setBoxes(prev => {
          const box = prev.find(b => b.id === activeBoxId);
          if (box && (box.w < 5 || box.h < 5)) {
             setActiveBoxId(null);
             return prev.filter(b => b.id !== activeBoxId);
          }
          return prev;
        });
      }
      setDragMode(null);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const toggleAspect = (newAspect: number | undefined) => {
    setAspect(newAspect);
    if (newAspect && activeBox) {
      setBoxes(prev => prev.map(b => b.id === activeBoxId ? { ...b, h: b.w / newAspect } : b));
    }
  };

  const handleDownloadZip = async () => {
    if (boxes.length === 0 || !imgRef.current || !file) return;
    setIsProcessing(true);

    setTimeout(async () => {
       try {
         const cleanSvgText = processedSvgText
            .replace(/<\?xml.*?\?>/gi, "")
            .replace(/<!DOCTYPE.*?>/gi, "");

         const zip = new JSZip();

         boxes.forEach((box, index) => {
            const svgWrapper = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.x} ${box.y} ${box.w} ${box.h}" width="${box.w}" height="${box.h}">
  ${cleanSvgText}
</svg>`;
            const filename = `${file.name.replace(".svg", "")}_crop_${index + 1}.svg`;
            zip.file(filename, svgWrapper);
         });

         const blob = await zip.generateAsync({ type: "blob" });
         const url = window.URL.createObjectURL(blob);
         const anchor = document.createElement("a");
         anchor.download = `${file.name.replace(".svg", "")}_sprites.zip`;
         anchor.href = url;
         anchor.click();
         window.URL.revokeObjectURL(url);
       } catch (err) {
         console.error(err);
         alert("Failed to generate ZIP");
       } finally {
         setIsProcessing(false);
       }
    }, 100);
  };

  const handleDeleteActive = () => {
    if (activeBoxId) {
       setBoxes(prev => prev.filter(b => b.id !== activeBoxId));
       setActiveBoxId(null);
    }
  };

  return (
    <ToolLayout
      title="SVG Sprite Cropper"
      description="Batch crop your SVG sprite sheets. Draw multiple crop boxes anywhere on the image, perfectly resize them, automatically strip background colors, and download them all as a ZIP archive."
      slug="svg-sprite-cropper"
      howToUse={[
        "Step 1: Drag and drop your SVG sprite sheet into the upload box.",
        "Step 2: Choose an Aspect Ratio preset or use 'Freeform'.",
        "Step 3: Toggle 'Remove Background' to strip out solid colored backgrounds.",
        "Step 4: Click and drag your mouse over a character to create a crop box.",
        "Step 5: Keep clicking and dragging to draw as many crop boxes as you want!",
        "Step 6: Click 'Download ZIP' to instantly save all your cropped SVGs."
      ]}
      features={[
        "Multi-Crop Selection: Draw multiple boxes on the same image simultaneously.",
        "Auto Background Removal: Visually strip out solid background layers with one click.",
        "Batch Vector Cropping: Save multiple crop areas and download them all at once.",
        "Real-Time Preview Box: See exactly what the active cropped character will look like.",
        "100% Client-Side Private: Your files are never uploaded to an external server."
      ]}
      faqs={[
        {
          question: "Can I crop multiple characters?",
          answer: "Yes! Simply click and drag anywhere on the image to draw a crop box. Then click and drag somewhere else to draw another one. You can select as many characters as you need."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full">
          <div className="flex flex-col lg:flex-row gap-8 w-full animate-in zoom-in-95 duration-500">
            
            {/* Left Column: Settings & Preview */}
            <div className="flex flex-col gap-6 w-full lg:max-w-sm rounded-3xl border border-border bg-card p-6 md:p-8 shadow-sm h-fit">
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <h3 className="font-black text-xl text-foreground flex items-center gap-2">
                   <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/><path d="m9 9 10 10"/><path d="m19 9-10 10"/></svg>
                   Crop Settings
                </h3>
                {file && (
                  <button 
                    onClick={() => { setFile(null); setImgSrc(""); setBoxes([]); setActiveBoxId(null); setOriginalSvgText(""); setProcessedSvgText(""); }}
                    className="text-[10px] font-bold text-muted-foreground hover:text-danger uppercase tracking-wider bg-surface px-3 py-1.5 rounded-md border border-border transition-colors flex items-center gap-1"
                  >
                    <X className="w-3 h-3" /> Clear Image
                  </button>
                )}
              </div>

              {/* Presets */}
              <div className="flex flex-col gap-3">
                 <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Aspect Ratios</label>
                 <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => toggleAspect(undefined)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === undefined ? "bg-emerald-500 text-white border-emerald-500 shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       Freeform
                    </button>
                    <button onClick={() => toggleAspect(1)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === 1 ? "bg-emerald-500 text-white border-emerald-500 shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       1:1 Square
                    </button>
                    <button onClick={() => toggleAspect(16 / 9)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === 16 / 9 ? "bg-emerald-500 text-white border-emerald-500 shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       16:9 Landscape
                    </button>
                    <button onClick={() => toggleAspect(9 / 16)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === 9 / 16 ? "bg-emerald-500 text-white border-emerald-500 shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       9:16 Portrait
                    </button>
                    <button onClick={() => toggleAspect(4 / 3)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === 4 / 3 ? "bg-emerald-500 text-white border-emerald-500 shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       4:3 Standard
                    </button>
                    <button onClick={() => toggleAspect(3 / 4)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === 3 / 4 ? "bg-emerald-500 text-white border-emerald-500 shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       3:4 Portrait
                    </button>
                 </div>
              </div>

              {/* Background Removal */}
              <div className="flex flex-col gap-3 mt-2">
                 <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Extra Options</label>
                 <label className="flex items-center gap-3 p-3 bg-surface border border-border rounded-xl cursor-pointer hover:bg-input transition-colors">
                   <div className="relative flex items-center">
                     <input 
                       type="checkbox" 
                       className="peer sr-only" 
                       checked={removeBg} 
                       onChange={(e) => setRemoveBg(e.target.checked)} 
                     />
                     <div className="w-5 h-5 border-2 border-muted-foreground rounded bg-card peer-checked:bg-emerald-500 peer-checked:border-emerald-500 transition-colors flex items-center justify-center">
                       <svg className="w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                     </div>
                   </div>
                   <div className="flex flex-col">
                     <span className="text-sm font-bold text-foreground">Remove Background</span>
                     <span className="text-[10px] text-muted-foreground leading-tight">Strips solid bg from preview and final crops.</span>
                   </div>
                 </label>
              </div>

              {/* Live Preview */}
              <div className="flex flex-col gap-2 mt-4">
                 <div className="flex items-center justify-between">
                   <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Live Preview (Active Box)</label>
                   {activeBoxId && <button onClick={handleDeleteActive} className="text-[10px] font-bold text-danger hover:underline">Delete Active Box</button>}
                 </div>
                 <div className="w-full bg-checkerboard rounded-2xl border border-border shadow-inner p-4 min-h-[150px] flex items-center justify-center overflow-hidden">
                    {activeBox && activeBox.w > 0 && activeBox.h > 0 ? (
                       <canvas
                          ref={previewCanvasRef}
                          style={{
                            maxWidth: "100%",
                            maxHeight: "200px",
                            objectFit: "contain",
                            border: "1px solid rgba(0,0,0,0.1)",
                            borderRadius: "8px",
                            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
                          }}
                        />
                    ) : (
                       <span className="text-xs font-bold text-muted-foreground text-center">
                          {!file ? "Upload an SVG first" : "Draw a box or select one to preview"}
                       </span>
                    )}
                 </div>
              </div>

              <button 
                onClick={handleDownloadZip}
                disabled={boxes.length === 0 || isProcessing}
                className="w-full mt-4 px-6 py-5 bg-emerald-500 text-white text-lg font-black uppercase tracking-widest rounded-2xl hover:bg-emerald-600 active:scale-95 transition-all shadow-xl disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Download className="w-5 h-5" />
                    Download {boxes.length > 0 ? `${boxes.length} Crops` : "ZIP"}
                  </>
                )}
              </button>
            </div>

            {/* Main Editor Panel */}
            <div className="flex flex-col flex-1 w-full rounded-3xl border border-border bg-card shadow-lg overflow-hidden">
               <div className="bg-surface px-6 py-4 border-b border-border flex justify-between items-center">
                  <h3 className="font-black text-foreground">Workspace</h3>
                  {file && <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-input px-2 py-1 rounded">Drag to create boxes</span>}
               </div>
               
               <div className="w-full h-full min-h-[500px] flex items-center justify-center bg-input p-4 sm:p-8 relative overflow-auto">
                 {!(file && imgSrc) ? (
                   <ImageDropzone 
                     onFileSelect={handleFileSelect}
                     accept=".svg, image/svg+xml"
                     title="Upload SVG Sprite Sheet"
                     subtitle="Drag and drop your SVG sheet here."
                   />
                 ) : (
                   <div 
                     className="relative inline-block border border-border shadow-2xl bg-white rounded-md touch-none select-none" 
                     style={{ cursor: "crosshair" }}
                   >
                     {/* checkerboard background behind the image to show transparency clearly */}
                     <div className="absolute inset-0 bg-checkerboard opacity-50 z-0"></div>
                     
                     {/* eslint-disable-next-line @next/next/no-img-element */}
                     <img
                       ref={imgRef}
                       src={imgSrc}
                       alt="SVG Preview"
                       onLoad={handleImageLoad}
                       className="max-w-full block pointer-events-none relative z-10"
                       style={{ minWidth: "300px", userSelect: "none" }}
                     />
                     
                     {/* Interactive Multi-Crop Overlay */}
                     {imgSize.w > 0 && imgSize.h > 0 && (
                       <svg 
                         ref={svgRef}
                         className="absolute top-0 left-0 w-full h-full z-20" 
                         viewBox={`0 0 ${imgSize.w} ${imgSize.h}`}
                         preserveAspectRatio="none"
                         style={{ touchAction: "none" }}
                         onPointerDown={onSvgPointerDown}
                         onPointerMove={onPointerMove}
                         onPointerUp={onPointerUp}
                         onPointerCancel={onPointerUp}
                       >
                         {/* Dark overlay for inactive areas to match standard cropper aesthetic */}
                         <mask id="boxes-mask">
                           <rect x="0" y="0" width="100%" height="100%" fill="white" />
                           {boxes.map(box => (
                              <rect key={box.id} x={box.x} y={box.y} width={box.w} height={box.h} fill="black" />
                           ))}
                         </mask>
                         <rect x="0" y="0" width="100%" height="100%" fill="rgba(0,0,0,0.5)" mask="url(#boxes-mask)" pointerEvents="none" />

                         {boxes.map((box, index) => {
                           const isActive = activeBoxId === box.id;
                           const isDraggingThis = dragMode !== null && isActive;
                           
                           const strokeW = Math.max(1, imgSize.w / 600);
                           const handleSize = Math.max(8, imgSize.w / 80);

                           return (
                             <g key={box.id}>
                               {/* Main Box Area (Draggable) - Classic White dashed border */}
                               <rect 
                                 x={box.x} 
                                 y={box.y} 
                                 width={box.w} 
                                 height={box.h} 
                                 fill="transparent"
                                 stroke="white"
                                 strokeWidth={strokeW * 1.5}
                                 strokeDasharray={isActive ? "none" : `${Math.max(4, imgSize.w / 150)}`}
                                 className={isDraggingThis ? "cursor-grabbing" : "cursor-move"}
                                 onPointerDown={(e) => onMovePointerDown(e, box)}
                               />

                               {/* Subtle black outline to ensure visibility on light backgrounds */}
                               <rect 
                                 x={box.x} 
                                 y={box.y} 
                                 width={box.w} 
                                 height={box.h} 
                                 fill="transparent"
                                 stroke="rgba(0,0,0,0.3)"
                                 strokeWidth={strokeW * 0.5}
                                 pointerEvents="none"
                               />
                               
                               {/* Number label - White to match aesthetic */}
                               <text
                                 x={box.x + 8}
                                 y={box.y + 18}
                                 fill="white"
                                 fontSize={Math.max(12, imgSize.w / 40)}
                                 fontWeight="bold"
                                 style={{ userSelect: "none", pointerEvents: "none", textShadow: "0px 1px 4px rgba(0,0,0,0.8)" }}
                               >
                                 #{index + 1}
                               </text>

                               {/* 4 Corner Resize Handles - White squares just like ReactCrop */}
                               {isActive && (
                                 <>
                                   <rect x={box.x - handleSize/2} y={box.y - handleSize/2} width={handleSize} height={handleSize} fill="white" stroke="rgba(0,0,0,0.3)" strokeWidth="1" className="cursor-nwse-resize" onPointerDown={(e) => onResizePointerDown(e, box, 'nw')} />
                                   <rect x={box.x + box.w - handleSize/2} y={box.y - handleSize/2} width={handleSize} height={handleSize} fill="white" stroke="rgba(0,0,0,0.3)" strokeWidth="1" className="cursor-nesw-resize" onPointerDown={(e) => onResizePointerDown(e, box, 'ne')} />
                                   <rect x={box.x - handleSize/2} y={box.y + box.h - handleSize/2} width={handleSize} height={handleSize} fill="white" stroke="rgba(0,0,0,0.3)" strokeWidth="1" className="cursor-nesw-resize" onPointerDown={(e) => onResizePointerDown(e, box, 'sw')} />
                                   <rect x={box.x + box.w - handleSize/2} y={box.y + box.h - handleSize/2} width={handleSize} height={handleSize} fill="white" stroke="rgba(0,0,0,0.3)" strokeWidth="1" className="cursor-nwse-resize" onPointerDown={(e) => onResizePointerDown(e, box, 'se')} />
                                 </>
                               )}
                             </g>
                           );
                         })}
                       </svg>
                     )}
                   </div>
                 )}
               </div>
            </div>

          </div>
      </div>
    </ToolLayout>
  );
}
