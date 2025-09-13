'use client';

import React, { useRef, useEffect, forwardRef, useImperativeHandle, useState, useCallback } from 'react';
import type { ToolOption, Point } from '@/lib/types';

type CanvasProps = {
  width: number;
  height: number;
  tool: ToolOption;
  color: string;
  brushSize: number;
  bgColor: string;
  tempCanvasRef: React.RefObject<HTMLCanvasElement>;
};

const drawLine = (ctx: CanvasRenderingContext2D, start: Point, end: Point, color: string, width: number) => {
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
};

const eraseLine = (ctx: CanvasRenderingContext2D, start: Point, end: Point, width: number) => {
    ctx.globalCompositeOperation = 'destination-out';
    drawLine(ctx, start, end, 'rgba(0,0,0,1)', width);
    ctx.globalCompositeOperation = 'source-over';
};

const drawShape = (ctx: CanvasRenderingContext2D, start: Point, end: Point, tool: ToolOption, color: string, width: number) => {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    const dx = end.x - start.x;
    const dy = end.y - start.y;

    switch (tool) {
        case 'square':
            ctx.strokeRect(start.x, start.y, dx, dy);
            break;
        case 'circle':
            const radius = Math.sqrt(dx * dx + dy * dy);
            ctx.arc(start.x, start.y, radius, 0, 2 * Math.PI);
            break;
        case 'triangle':
            ctx.moveTo(start.x + dx / 2, start.y);
            ctx.lineTo(start.x, end.y);
            ctx.lineTo(end.x, end.y);
            ctx.closePath();
            break;
        default: break;
    }
    ctx.stroke();
};


export const Canvas = forwardRef<HTMLCanvasElement, CanvasProps>(
  ({ width, height, tool, color, brushSize, bgColor, tempCanvasRef }, ref) => {
    const internalCanvasRef = useRef<HTMLCanvasElement>(null);
    useImperativeHandle(ref, () => internalCanvasRef.current!);

    const [isDrawing, setIsDrawing] = useState(false);
    const startPoint = useRef<Point | null>(null);
    const prevPoint = useRef<Point | null>(null);

    useEffect(() => {
      const canvas = internalCanvasRef.current;
      const tempCanvas = tempCanvasRef.current;
      if (!canvas || !tempCanvas) return;

      const mainCtx = canvas.getContext('2d');
      if (mainCtx) {
        mainCtx.fillStyle = bgColor;
        mainCtx.fillRect(0, 0, width, height);
      }
    }, [width, height, bgColor, tempCanvasRef]);

    const getPoint = useCallback((e: MouseEvent | TouchEvent) => {
      const canvas = tempCanvasRef.current;
      if (!canvas) throw new Error("Canvas not found");
      const rect = canvas.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      return { x: clientX - rect.left, y: clientY - rect.top };
    }, [tempCanvasRef]);

    const handleStart = useCallback((e: MouseEvent | TouchEvent) => {
        if ((e as MouseEvent).button && (e as MouseEvent).button !== 0) return;
        e.preventDefault();
        
        const mainCtx = internalCanvasRef.current?.getContext('2d');
        if (!mainCtx) return;

        setIsDrawing(true);
        const point = getPoint(e);
        startPoint.current = point;
        prevPoint.current = point;

        if (tool === 'pen' || tool === 'eraser') {
            if (tool === 'pen') {
                drawLine(mainCtx, point, point, color, brushSize);
            } else {
                eraseLine(mainCtx, point, point, brushSize);
            }
        }
    }, [tool, color, brushSize, getPoint]);

    const handleMove = useCallback((e: MouseEvent | TouchEvent) => {
        if (!isDrawing) return;
        e.preventDefault();

        const mainCtx = internalCanvasRef.current?.getContext('2d');
        const tempCtx = tempCanvasRef.current?.getContext('2d');
        if (!mainCtx || !tempCtx || !tempCanvasRef.current) return;
        
        const currentPoint = getPoint(e);
        
        if (tool === 'pen' || tool === 'eraser') {
            if (!prevPoint.current) return;
            if (tool === 'pen') {
                drawLine(mainCtx, prevPoint.current, currentPoint, color, brushSize);
            } else {
                eraseLine(mainCtx, prevPoint.current, currentPoint, brushSize);
            }
            prevPoint.current = currentPoint;
        } else {
            if (!startPoint.current) return;
            tempCtx.clearRect(0, 0, tempCanvasRef.current.width, tempCanvasRef.current.height);
            drawShape(tempCtx, startPoint.current, currentPoint, tool, color, brushSize);
        }
    }, [isDrawing, tool, color, brushSize, getPoint, tempCanvasRef]);

    const handleEnd = useCallback((e: MouseEvent | TouchEvent) => {
        if (!isDrawing) return;
        e.preventDefault();
        
        const mainCtx = internalCanvasRef.current?.getContext('2d');
        const tempCtx = tempCanvasRef.current?.getContext('2d');
        if (!mainCtx || !tempCtx || !tempCanvasRef.current) return;
        
        setIsDrawing(false);
        const endPoint = getPoint(e);
        
        if (tool !== 'pen' && tool !== 'eraser' && startPoint.current) {
            tempCtx.clearRect(0, 0, tempCanvasRef.current.width, tempCanvasRef.current.height);
            drawShape(mainCtx, startPoint.current, endPoint, tool, color, brushSize);
        }

        startPoint.current = null;
        prevPoint.current = null;
    }, [isDrawing, tool, color, brushSize, getPoint, tempCanvasRef]);
    
    useEffect(() => {
        const tempCanvas = tempCanvasRef.current;
        if (!tempCanvas) return;

        tempCanvas.addEventListener('mousedown', handleStart);
        tempCanvas.addEventListener('mousemove', handleMove);
        window.addEventListener('mouseup', handleEnd);
        tempCanvas.addEventListener('touchstart', handleStart, { passive: false });
        tempCanvas.addEventListener('touchmove', handleMove, { passive: false });
        window.addEventListener('touchend', handleEnd);

        return () => {
            tempCanvas.removeEventListener('mousedown', handleStart);
            tempCanvas.removeEventListener('mousemove', handleMove);
            window.removeEventListener('mouseup', handleEnd);
            tempCanvas.removeEventListener('touchstart', handleStart);
            tempCanvas.removeEventListener('touchmove', handleMove);
            window.removeEventListener('touchend', handleEnd);
        };
    }, [handleStart, handleMove, handleEnd, tempCanvasRef]);

    useEffect(() => {
        const canvas = internalCanvasRef.current;
        const tempCanvas = tempCanvasRef.current;
        if(canvas) canvas.width = width;
        if(tempCanvas) tempCanvas.width = width;
        if(canvas) canvas.height = height;
        if(tempCanvas) tempCanvas.height = height;
    }, [width, height]);

    return (
        <>
            <canvas ref={internalCanvasRef} className="absolute top-0 left-0 bg-transparent" />
            <canvas ref={tempCanvasRef} className="absolute top-0 left-0 bg-transparent cursor-crosshair" />
        </>
    );
  }
);

Canvas.displayName = 'Canvas';
