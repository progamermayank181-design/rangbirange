'use client';

import { useState, useRef, useEffect } from 'react';
import { Canvas } from '@/components/rang-biranga/canvas';
import { Toolbar } from '@/components/rang-biranga/toolbar';
import type { ToolOption } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export default function PaintApp() {
  const { toast } = useToast();
  const [tool, setTool] = useState<ToolOption>('pen');
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(5);
  const [bgColor, setBgColor] = useState('#F0F0F0');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tempCanvasRef = useRef<HTMLCanvasElement>(null);

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  useEffect(() => {
    clear();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bgColor]);
  
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'rang-biranga.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };
  
  const handleGeneratedImage = (imageDataUri: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      const hRatio = canvas.width / img.width;
      const vRatio = canvas.height / img.height;
      const ratio = Math.min(hRatio, vRatio, 1);
      const centerShift_x = (canvas.width - img.width * ratio) / 2;
      const centerShift_y = (canvas.height - img.height * ratio) / 2;
      ctx.drawImage(
        img, 
        0, 
        0, 
        img.width, 
        img.height, 
        centerShift_x, 
        centerShift_y, 
        img.width * ratio, 
        img.height * ratio
      );
    };
    img.onerror = () => {
      toast({
        variant: 'destructive',
        title: 'Error loading image',
        description: 'The generated image could not be loaded onto the canvas.',
      });
    }
    img.src = imageDataUri;
  };

  return (
    <div className="flex w-full max-w-7xl flex-col items-center gap-4">
      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary tracking-tight">Rang Biranga</h1>
        <p className="text-muted-foreground mt-2">Unleash your creativity on the digital canvas</p>
      </header>
      <Toolbar
        tool={tool}
        setTool={setTool}
        color={color}
        setColor={setColor}
        brushSize={brushSize}
        setBrushSize={setBrushSize}
        bgColor={bgColor}
        setBgColor={setBgColor}
        clearCanvas={clear}
        downloadImage={handleDownload}
        onImageGenerated={handleGeneratedImage}
      />
      <div className="relative w-full aspect-[16/9] shadow-lg rounded-lg overflow-hidden border-2 border-primary/20 bg-white">
        <Canvas
          ref={canvasRef}
          tempCanvasRef={tempCanvasRef}
          width={1280}
          height={720}
          tool={tool}
          color={color}
          brushSize={brushSize}
          bgColor={bgColor}
        />
      </div>
    </div>
  );
}
