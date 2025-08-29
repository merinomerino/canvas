"use client";

import React from 'react';
import type { fabric } from 'fabric';
import {
  ChevronsUp,
  ChevronUp,
  ChevronDown,
  ChevronsDown,
  Trash2,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface LayerPanelProps {
  canvasRef: React.RefObject<fabric.Canvas | null>;
  objects: fabric.Object[];
  onLayerUpdate: () => void;
}

export function LayerPanel({ canvasRef, objects, onLayerUpdate }: LayerPanelProps) {
  const canvas = canvasRef.current;

  const getObjectThumbnail = (obj: fabric.Object) => {
    if (obj.type === 'image' && (obj as fabric.Image).getElement()) {
      return (obj as fabric.Image).getSrc();
    }
    // Fallback for other object types or if src is not available
    return obj.toDataURL({
      format: 'png',
      width: 32,
      height: 32,
    });
  };

  const selectObject = (obj: fabric.Object) => {
    if (canvas) {
      canvas.setActiveObject(obj);
      canvas.renderAll();
    }
  };
  
  const bringToFront = (obj: fabric.Object) => {
    if (canvas) {
      canvas.bringToFront(obj);
      canvas.renderAll();
      onLayerUpdate();
    }
  };

  const sendToBack = (obj: fabric.Object) => {
    if (canvas) {
      canvas.sendToBack(obj);
      canvas.renderAll();
      onLayerUpdate();
    }
  };

  const moveForward = (obj: fabric.Object) => {
    if (canvas) {
      canvas.bringForward(obj);
      canvas.renderAll();
      onLayerUpdate();
    }
  };

  const moveBackward = (obj: fabric.Object) => {
    if (canvas) {
      canvas.sendBackwards(obj);
      canvas.renderAll();
      onLayerUpdate();
    }
  };
  
  const deleteObject = (obj: fabric.Object) => {
    if (canvas) {
      canvas.remove(obj);
      canvas.discardActiveObject();
      canvas.renderAll();
      onLayerUpdate();
    }
  };
  
  const activeObject = canvas?.getActiveObject();
  const reversedObjects = [...objects].reverse();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Layers</CardTitle>
        <CardDescription>Manage and reorder canvas elements.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-48 w-full rounded-md border">
          <div className="p-4">
            {reversedObjects.length === 0 ? (
              <p className="text-sm text-center text-muted-foreground">The canvas is empty.</p>
            ) : (
              <ul className="space-y-2">
                {reversedObjects.map((obj, index) => (
                  <li
                    key={index}
                    onClick={() => selectObject(obj)}
                    className={cn(
                        "flex items-center p-2 rounded-md transition-colors cursor-pointer",
                        obj === activeObject ? "bg-accent/50" : "hover:bg-accent/20"
                    )}
                  >
                    <img
                      src={getObjectThumbnail(obj)}
                      alt="Layer thumbnail"
                      className="w-8 h-8 object-contain rounded-sm mr-3 border"
                    />
                    <span className="flex-1 text-sm font-medium truncate">{obj.type}</span>
                    <div className="flex items-center gap-1 ml-2">
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); bringToFront(obj); }} title="Bring to Front"><ChevronsUp /></Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); moveForward(obj); }} title="Move Forward"><ChevronUp /></Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); moveBackward(obj); }} title="Move Backward"><ChevronDown /></Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); sendToBack(obj); }} title="Send to Back"><ChevronsDown /></Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive/70 hover:text-destructive" onClick={(e) => { e.stopPropagation(); deleteObject(obj); }} title="Delete"><Trash2 /></Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
