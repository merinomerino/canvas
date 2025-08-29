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
    
    const dpi = 96;
    const canvasWidthPx = cmToPx(sizeCm.width, dpi);
    const canvasHeightPx = cmToPx(sizeCm.height, dpi);
    
    const clipPath = new fabric.Rect({
        left: 0,
        top: 0,
        width: canvasWidthPx,
        height: canvasHeightPx,
        absolutePositioned: true
    });

    const canvas = new fabric.Canvas(canvasEl.current, {
      selectionColor: 'rgba(208, 184, 255, 0.3)',
      selectionBorderColor: 'rgb(208, 184, 255)',
      selectionLineWidth: 2,
      preserveObjectStacking: true,
      clipPath: clipPath,
    });
    fabricCanvasRef.current = canvas;
    onReady(canvas);

    return () => {
      onReady(null);
      canvas.dispose();
      fabricCanvasRef.current = null;
    };
  }, [onReady, sizeCm.height, sizeCm.width]);

  // Handle canvas resizing and dimension changes
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    const container = canvasContainer.current;
    if (!canvas || !container) return;

    const dpi = 96;
    const canvasWidthPx = cmToPx(sizeCm.width, dpi);
    const canvasHeightPx = cmToPx(sizeCm.height, dpi);
    
    const updateCanvasSize = () => {
      const availableWidth = container.offsetWidth * 0.9;
      const availableHeight = container.offsetHeight * 0.9;

      const scale = Math.min(
        availableWidth / canvasWidthPx,
        availableHeight / canvasHeightPx,
        1
      );

      canvas.setDimensions({
          width: canvasWidthPx,
          height: canvasHeightPx
      });
      
      const clipPath = new fabric.Rect({
          left: 0,
          top: 0,
          width: canvasWidthPx,
          height: canvasHeightPx,
          absolutePositioned: true
      });
      canvas.clipPath = clipPath;

      canvas.setViewportTransform([scale, 0, 0, scale, 0, 0]);
      
      canvas.setWidth(canvasWidthPx);
      canvas.setHeight(canvasHeightPx);
      
      canvas.setZoom(scale);
      
      canvas.renderAll();
    };

    updateCanvasSize();
    
    // We still use ResizeObserver to handle container size changes
    const ro = new ResizeObserver(updateCanvasSize);
    ro.observe(container);

    return () => {
      ro.disconnect();
    };
  }, [sizeCm]);

  return (
    <div ref={canvasContainer} className="w-full h-full flex items-center justify-center">
      <canvas ref={canvasEl} className="border border-dashed rounded-lg shadow-inner" />
    </div>
  );
});

    