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

  useEffect(() => {
    if (!canvasEl.current || !canvasContainer.current) return;

    const dpi = 96;
    const canvasWidthPx = cmToPx(sizeCm.width, dpi);
    const canvasHeightPx = cmToPx(sizeCm.height, dpi);
    
    const container = canvasContainer.current;
    
    const initCanvas = () => {
      if (fabricCanvasRef.current) {
        fabricCanvasRef.current.dispose();
      }

      const availableWidth = container.offsetWidth * 0.9;
      const availableHeight = container.offsetHeight * 0.9;

      const scale = Math.min(
        availableWidth / canvasWidthPx,
        availableHeight / canvasHeightPx,
        1
      );

      const canvas = new fabric.Canvas(canvasEl.current, {
        width: canvasWidthPx,
        height: canvasHeightPx,
        backgroundColor: '#ffffff',
        selectionColor: 'rgba(208, 184, 255, 0.3)',
        selectionBorderColor: 'rgb(208, 184, 255)',
        selectionLineWidth: 2,
        preserveObjectStacking: true,
      });
      
      canvas.setDimensions({
          width: canvasWidthPx * scale,
          height: canvasHeightPx * scale
      });
      canvas.setZoom(scale);
      canvas.renderAll();
      
      fabricCanvasRef.current = canvas;
      onReady(canvas);
    }
    
    initCanvas();

    const ro = new ResizeObserver(() => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return;

        const newScale = Math.min(
          (container.offsetWidth * 0.9) / canvasWidthPx,
          (container.offsetHeight * 0.9) / canvasHeightPx,
          1
        );
        canvas.setDimensions({
            width: canvasWidthPx * newScale,
            height: canvasHeightPx * newScale
        });
        canvas.setZoom(newScale);
        canvas.renderAll();
    });
    ro.observe(container);

    return () => {
      ro.disconnect();
      if (fabricCanvasRef.current) {
        fabricCanvasRef.current.dispose();
        fabricCanvasRef.current = null;
      }
      onReady(null);
    };
  }, [sizeCm, onReady]);

  return (
    <div ref={canvasContainer} className="w-full h-full flex items-center justify-center">
      <canvas ref={canvasEl} className="border border-dashed rounded-lg shadow-inner bg-white" />
    </div>
  );
});
