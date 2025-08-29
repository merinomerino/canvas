"use client";

import React, { useEffect, useRef, memo } from 'react';
import { fabric } from 'fabric';
import { cmToPx } from '@/lib/conversions';

interface FabricCanvasProps {
  sizeCm: { width: number; height: number };
  onReady: (canvas: fabric.Canvas | null) => void;
}

export const FabricCanvas = memo(function FabricCanvas({ sizeCm, onReady }: FabricCanvasProps) {
  const canvasEl = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);

  // Initialize canvas only once
  useEffect(() => {
    if (!canvasEl.current) return;
    
    const canvas = new fabric.Canvas(canvasEl.current, {
      selectionColor: 'rgba(208, 184, 255, 0.3)',
      selectionBorderColor: 'rgb(208, 184, 255)',
      selectionLineWidth: 2,
      preserveObjectStacking: true,
      backgroundColor: '#f0f0f0', // BG for the entire workspace
    });
    fabricCanvasRef.current = canvas;
    onReady(canvas);

    return () => {
      onReady(null);
      canvas.dispose();
      fabricCanvasRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onReady]);

  // Handle canvas resizing and dimension changes
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const dpi = 96;
    const visibleWidthPx = cmToPx(sizeCm.width, dpi);
    const visibleHeightPx = cmToPx(sizeCm.height, dpi);
    
    // Make the fabric canvas larger than the visible area to show controls
    const PADDING = 200; // Extra space around the visible area
    const canvasWidthPx = visibleWidthPx + PADDING * 2;
    const canvasHeightPx = visibleHeightPx + PADDING * 2;
    
    canvas.setDimensions({
        width: canvasWidthPx,
        height: canvasHeightPx,
    });
    
    // Define the visible area as a clipPath
    const clipRect = new fabric.Rect({
        left: PADDING,
        top: PADDING,
        width: visibleWidthPx,
        height: visibleHeightPx,
        fill: '#ffffff',
        selectable: false,
        evented: false,
    });
    canvas.clipPath = clipRect;
    
    const parent = canvasEl.current?.parentElement;
    if (!parent) return;

    const availableWidth = parent.offsetWidth;
    const availableHeight = parent.offsetHeight;
    
    const scale = Math.min(
      availableWidth / (visibleWidthPx + 40), // add some padding to the view
      availableHeight / (visibleHeightPx + 40)
    ) * 0.95;

    canvas.setZoom(scale);
    // Center the viewport on the visible area
    const vpt = canvas.viewportTransform;
    if(vpt) {
        vpt[4] = (availableWidth - visibleWidthPx * scale) / 2 - (PADDING * scale);
        vpt[5] = (availableHeight - visibleHeightPx * scale) / 2 - (PADDING * scale);
    }
    
    canvas.renderAll();

    const ro = new ResizeObserver(() => {
        // Recalculate scale and position on resize
        const newParent = canvasEl.current?.parentElement;
        if (!newParent) return;
        const newAvailableWidth = newParent.offsetWidth;
        const newAvailableHeight = newParent.offsetHeight;
        
        const newScale = Math.min(
            newAvailableWidth / (visibleWidthPx + 40),
            newAvailableHeight / (visibleHeightPx + 40)
        ) * 0.95;
        
        canvas.setZoom(newScale);
        const newVpt = canvas.viewportTransform;
        if(newVpt) {
            newVpt[4] = (newAvailableWidth - visibleWidthPx * newScale) / 2 - (PADDING * newScale);
            newVpt[5] = (newAvailableHeight - visibleHeightPx * newScale) / 2 - (PADDING * newScale);
        }
        canvas.renderAll();
    });
    
    if(parent) {
      ro.observe(parent);
    }
    
    return () => {
      ro.disconnect();
    };
  }, [sizeCm]);

  return (
    <div className="w-full h-full flex items-center justify-center">
        <canvas ref={canvasEl} className="border border-dashed rounded-lg shadow-inner" />
    </div>
  );
});
