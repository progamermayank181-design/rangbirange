'use client';

import { useState } from 'react';
import { Brush, Eraser, Square, Circle, Trash2, Download, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { TriangleIcon } from './icons';
import type { ToolOption } from '@/lib/types';
import { GenerateImageDialog } from './generate-image-dialog';

type ToolbarProps = {
  tool: ToolOption;
  setTool: (tool: ToolOption) => void;
  color: string;
  setColor: (color: string) => void;
  brushSize: number;
  setBrushSize: (size: number) => void;
  bgColor: string;
  setBgColor: (color: string) => void;
  clearCanvas: () => void;
  downloadImage: () => void;
  onImageGenerated: (imageDataUri: string) => void;
};

const colors = [
  '#000000', '#ef4444', '#f97316', '#eab308', '#22c55e', '#29ABE2', '#3b82f6', '#a855f7', '#ec4899', '#f0f0f0'
];

export function Toolbar({
  tool, setTool, color, setColor, brushSize, setBrushSize, bgColor, setBgColor, clearCanvas, downloadImage, onImageGenerated
}: ToolbarProps) {
  const [isGenerateImageOpen, setIsGenerateImageOpen] = useState(false);

  const tools: { name: ToolOption, icon: React.ReactNode, label: string }[] = [
    { name: 'pen', icon: <Brush />, label: 'Pen' },
    { name: 'eraser', icon: <Eraser />, label: 'Eraser' },
    { name: 'square', icon: <Square />, label: 'Square' },
    { name: 'circle', icon: <Circle />, label: 'Circle' },
    { name: 'triangle', icon: <TriangleIcon />, label: 'Triangle' },
  ];

  return (
    <TooltipProvider delayDuration={100}>
      <div className="w-full flex flex-wrap items-center justify-center gap-2 md:gap-4 rounded-lg bg-card p-2 shadow-md border">
        
        <div className="flex items-center gap-1">
          {tools.map(({ name, icon, label }) => (
            <Tooltip key={name}>
              <TooltipTrigger asChild>
                <Button
                  variant={tool === name ? 'secondary' : 'ghost'}
                  size="icon"
                  onClick={() => setTool(name)}
                  aria-label={label}
                  className={`transition-all ${tool === name ? 'ring-2 ring-primary scale-110' : ''}`}
                >
                  {icon}
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>{label}</p></TooltipContent>
            </Tooltip>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="relative w-10 h-10">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  aria-label="Custom color picker"
                />
                <div className="w-full h-full rounded-full border-2 border-muted-foreground/50 pointer-events-none" style={{ backgroundColor: color }}></div>
              </div>
            </TooltipTrigger>
            <TooltipContent><p>Custom Color</p></TooltipContent>
          </Tooltip>
          {colors.map((c) => (
            <Tooltip key={c}>
              <TooltipTrigger asChild>
                <Button
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full p-0 border-2 transition-transform hover:scale-110 ${color.toLowerCase() === c.toLowerCase() ? 'border-primary ring-2 ring-primary/50' : 'border-muted-foreground/20'}`}
                  style={{ backgroundColor: c }}
                  aria-label={`Color ${c}`}
                />
              </TooltipTrigger>
              <TooltipContent><p>{c}</p></TooltipContent>
            </Tooltip>
          ))}
        </div>

        <div className="flex items-center gap-3 w-32 md:w-40">
          <Tooltip>
            <TooltipTrigger><Brush className="text-muted-foreground" /></TooltipTrigger>
            <TooltipContent><p>Brush Size</p></TooltipContent>
          </Tooltip>
          <Slider
            min={1}
            max={50}
            step={1}
            value={[brushSize]}
            onValueChange={(value) => setBrushSize(value[0])}
            aria-label="Brush size"
          />
        </div>

        <div className="flex items-center gap-1">
          <Popover>
            <Tooltip>
              <TooltipTrigger asChild>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Canvas Background">
                    <div className="w-6 h-6 rounded-sm border" style={{ backgroundColor: bgColor }} />
                  </Button>
                </PopoverTrigger>
              </TooltipTrigger>
              <TooltipContent><p>Canvas Background</p></TooltipContent>
            </Tooltip>
            <PopoverContent className="w-auto p-2">
              <div className="flex flex-col gap-2 items-center">
                <Label>Background</Label>
                <div className="relative w-10 h-10">
                    <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"/>
                    <div className="w-full h-full rounded-md border pointer-events-none" style={{ backgroundColor: bgColor }}></div>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={() => setIsGenerateImageOpen(true)} aria-label="Generate Image" className="text-accent-foreground bg-accent hover:bg-accent/90">
                <Sparkles />
              </Button>
            </TooltipTrigger>
            <TooltipContent><p>Generate Image with AI</p></TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={clearCanvas} aria-label="Clear Canvas">
                <Trash2 />
              </Button>
            </TooltipTrigger>
            <TooltipContent><p>Clear Canvas</p></TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={downloadImage} aria-label="Download Image">
                <Download />
              </Button>
            </TooltipTrigger>
            <TooltipContent><p>Download Image</p></TooltipContent>
          </Tooltip>
        </div>
      </div>
      <GenerateImageDialog
        isOpen={isGenerateImageOpen}
        setIsOpen={setIsGenerateImageOpen}
        onImageGenerated={onImageGenerated}
      />
    </TooltipProvider>
  );
}
