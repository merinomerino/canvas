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
  const canvasContainer = useRef<HTMLDivElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);

  // Initialize canvas only once
  useEffect(() => {
    if (!canvasEl.current) return;
    
    const canvas = new fabric.Canvas(canvasEl.current, {
      selectionColor: 'rgba(208, 184, 255, 0.3)',
      selectionBorderColor: 'rgb(208, 184, 255)',
      selectionLineWidth: 2,
      preserveObjectStacking: true,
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
    const container = canvasContainer.current;
    if (!canvas || !container) return;

    const dpi = 96;
    const visibleWidthPx = cmToPx(sizeCm.width, dpi);
    const visibleHeightPx = cmToPx(sizeCm.height, dpi);

    // Make the fabric canvas larger than the visible area to show controls
    const PADDING = 100; // Extra space around the visible area
    const canvasWidthPx = visibleWidthPx + PADDING * 2;
    const canvasHeightPx = visibleHeightPx + PADDING * 2;

    const updateCanvasSize = () => {
      const parent = container.parentElement;
      if (!parent) return;

      const availableWidth = parent.offsetWidth * 0.9;
      const availableHeight = parent.offsetHeight * 0.9;
      
      const scale = Math.min(
        availableWidth / visibleWidthPx,
        availableHeight / visibleHeightPx
      );
      
      container.style.width = `${visibleWidthPx * scale}px`;
      container.style.height = `${visibleHeightPx * scale}px`;
      
      canvas.setDimensions({
        width: canvasWidthPx,
        height: canvasHeightPx,
      });

      canvas.setZoom(scale);
      // Center the viewport on the visible area
      const vpt = canvas.viewportTransform;
      if(vpt) {
        vpt[4] = (container.offsetWidth - (visibleWidthPx * scale)) / 2 - (PADDING * scale);
        vpt[5] = (container.offsetHeight - (visibleHeightPx * scale)) / 2 - (PADDING * scale);
      }
      
      canvas.renderAll();
    };

    updateCanvasSize();
    
    const ro = new ResizeObserver(updateCanvasSize);
    if(container.parentElement) {
      ro.observe(container.parentElement);
    }
    

    return () => {
      ro.disconnect();
    };
  }, [sizeCm]);

  return (
    <div 
      ref={canvasContainer} 
      className="overflow-hidden border border-dashed rounded-lg shadow-inner bg-muted/20"
    >
      <canvas ref={canvasEl}/>
    </div>
  );
});
