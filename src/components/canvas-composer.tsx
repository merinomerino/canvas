"use client";

import { useState, useRef, useCallback, useEffect } from 'react';
import type { fabric } from 'fabric';
import dynamic from 'next/dynamic';
import { Download, Upload, ZoomIn, ZoomOut, Redo, Undo, Trash2 } from 'lucide-react';
import { cmToPx } from '@/lib/conversions';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { PrintPreview } from './print-preview';
import { LayerPanel } from './layer-panel';
import { useToast } from "@/hooks/use-toast";

const FabricCanvas = dynamic(() => import('./fabric-canvas').then(mod => mod.FabricCanvas), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-muted/50 rounded-lg flex items-center justify-center animate-pulse">Loading Canvas...</div>
});

type HistoryState = {
  undo: string[];
  redo: string[];
};

export function CanvasComposer() {
  const [lienzoCm, setLienzoCm] = useState({ width: 8.5, height: 11 });
  const [lienzoInput, setLienzoInput] = useState({ width: '8.5', height: '11' });
  const [designDataURL, setDesignDataURL] = useState<string | null>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [history, setHistory] = useState<HistoryState>({ undo: [], redo: [] });
  const [isCanvasModified, setIsCanvasModified] = useState(false);
  const [canvasObjects, setCanvasObjects] = useState<fabric.Object[]>([]);
  
  const updateLayers = useCallback(() => {
    const canvas = fabricCanvasRef.current;
    if (canvas) {
      setCanvasObjects(canvas.getObjects().filter(o => o.data?.type !== 'background'));
    }
  }, []);

  const addBackground = useCallback(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const widthPx = cmToPx(lienzoCm.width);
    const heightPx = cmToPx(lienzoCm.height);

    // Remove old background if it exists
    const oldBackground = canvas.getObjects().find(o => o.data?.type === 'background');
    if (oldBackground) {
        canvas.remove(oldBackground);
    }
    
    const background = new fabric.Rect({
      width: widthPx,
      height: heightPx,
      fill: '#ffffff',
      selectable: false,
      evented: false,
      data: { type: 'background' },
    });
    
    canvas.add(background);
    canvas.sendToBack(background);
    canvas.renderAll();
    updateLayers();
  }, [lienzoCm.width, lienzoCm.height, updateLayers]);


  const saveState = useCallback(() => {
    const canvas = fabricCanvasRef.current;
    if (canvas && isCanvasModified) {
      const json = JSON.stringify(canvas.toJSON(['data']));
      setHistory(prev => ({
        undo: [...prev.undo, json],
        redo: []
      }));
      setIsCanvasModified(false);
      updateLayers();
    }
  }, [isCanvasModified, updateLayers]);
  
  const handleUndo = () => {
    const canvas = fabricCanvasRef.current;
    if (canvas && history.undo.length > 1) { // always keep one state
      const lastState = history.undo.pop() as string;
      const currentState = history.undo[history.undo.length -1];
      setHistory(prev => ({
        ...prev,
        redo: [lastState, ...prev.redo],
      }));
      canvas.loadFromJSON(JSON.parse(currentState), () => {
        canvas.renderAll();
        updateLayers();
      });
    }
  };

  const handleRedo = () => {
    const canvas = fabricCanvasRef.current;
    if (canvas && history.redo.length > 0) {
      const nextState = history.redo.shift() as string;
       setHistory(prev => ({
        undo: [...prev.undo, nextState],
        redo: [...prev.redo],
      }));
      canvas.loadFromJSON(JSON.parse(nextState), () => {
        canvas.renderAll();
        updateLayers();
      });
    }
  };
  
  const applyCanvasSize = () => {
    const width = parseFloat(lienzoInput.width);
    const height = parseFloat(lienzoInput.height);
    if (!isNaN(width) && !isNaN(height) && width > 0 && height > 0) {
      setLienzoCm({ width, height });
      setDesignDataURL(null);
      setHistory({ undo: [], redo: [] }); // Reset history on canvas change
    } else {
      toast({
        variant: "destructive",
        title: "Invalid Dimensions",
        description: "Please enter valid numbers for width and height.",
      })
    }
  };

  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (canvas) {
      addBackground();
       // Clear existing objects except background
      const objects = canvas.getObjects().filter(o => o.data?.type !== 'background');
      objects.forEach(o => canvas.remove(o));
      canvas.renderAll();
    }
  }, [lienzoCm, addBackground]);


  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const fabricCanvas = fabricCanvasRef.current;

    if (!file || !fabricCanvas) return;
    
    console.log(`File selected: ${file.name} ${file.type}`);

    const validImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/svg+xml'];
    if (!validImageTypes.includes(file.type)) {
      toast({
        variant: "destructive",
        title: "Invalid File Type",
        description: "Please upload a valid image file (jpg, png, gif, svg).",
      });
      if (e.target) e.target.value = '';
      return;
    }
    
    const reader = new FileReader();
    console.log("FileReader.readAsDataURL called");
    reader.onload = (f) => {
      console.log("FileReader onload event");
      const data = f.target?.result as string;
      if (!data) return;
      
      console.log(`Image data URL created, length: ${data.length}`);

      fabric.Image.fromURL(data, (img) => {
        console.log("fabric.Image.fromURL callback executed");
        if (!img) return;

        const canvasWidth = fabricCanvas.getWidth() ?? 0;
        const canvasHeight = fabricCanvas.getHeight() ?? 0;
        console.log(`Canvas dimensions: ${canvasWidth} x ${canvasHeight}`);
        
        img.scaleToWidth(canvasWidth * 0.8);
        if (img.getScaledHeight() > canvasHeight * 0.8) {
          img.scaleToHeight(canvasHeight * 0.8);
        }
        console.log("Image scaled");
        
        fabricCanvas.add(img);
        console.log("Image added to canvas");
        fabricCanvas.centerObject(img);
        console.log("Image centered");
        img.setCoords();
        fabricCanvas.setActiveObject(img);
        console.log("Image set as active object");
        fabricCanvas.renderAll();
        console.log("Canvas re-rendered");
        setIsCanvasModified(true); // Mark canvas as modified
      }, { crossOrigin: 'anonymous' });
    };
    reader.readAsDataURL(file);
    if (e.target) e.target.value = '';
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleExport = () => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas || fabricCanvas.getObjects().length <= 1) { // <= 1 to account for background
      toast({
        variant: "destructive",
        title: "Canvas is Empty",
        description: "Add an image to the canvas before exporting.",
      });
      return;
    }

    // Hide background for export
    const background = fabricCanvas.getObjects().find(o => o.data?.type === 'background');
    if (background) background.set({ visible: false });
    fabricCanvas.renderAll();

    const dataURL = fabricCanvas.toDataURL({
      format: 'png',
      quality: 1.0,
      multiplier: 300 / 96,
    });
    
    // Show background again
    if (background) background.set({ visible: true });
    fabricCanvas.renderAll();


    setDesignDataURL(dataURL);
    toast({
      title: "Design Exported",
      description: "Your design is ready for print preview.",
    });
  };
  
  const zoomIn = () => {
    const canvas = fabricCanvasRef.current;
    if (canvas) {
      const newZoom = canvas.getZoom() * 1.1;
      canvas.setZoom(newZoom > 5 ? 5 : newZoom);
    }
  };
  const zoomOut = () => {
    const canvas = fabricCanvasRef.current;
    if (canvas) {
      const newZoom = canvas.getZoom() / 1.1;
       canvas.setZoom(newZoom < 0.1 ? 0.1 : newZoom);
    }
  };
  
  const deleteSelected = () => {
    const canvas = fabricCanvasRef.current;
    if (canvas) {
        const activeObjects = canvas.getActiveObjects();
        if(activeObjects.length > 0) {
            activeObjects.forEach(obj => canvas.remove(obj));
            canvas.discardActiveObject();
            canvas.renderAll();
            setIsCanvasModified(true);
        }
    }
  };

  const setCanvas = useCallback((canvas: fabric.Canvas | null) => {
    fabricCanvasRef.current = canvas;
    if (canvas) {
        addBackground();
        // Initial state save
        const json = JSON.stringify(canvas.toJSON(['data']));
        setHistory({ undo: [json], redo: [] });
        
        const onModified = () => setIsCanvasModified(true);
        const onSelection = () => updateLayers();

        canvas.on('object:modified', onModified);
        canvas.on('object:added', onModified);
        canvas.on('object:removed', onModified);
        canvas.on('selection:created', onSelection);
        canvas.on('selection:updated', onSelection);
        canvas.on('selection:cleared', onSelection);

        canvas.on('object:moving', (e) => {
          const obj = e.target;
          if (!obj) return;
      
          // if object is too big ignore
          if (
            obj.getScaledHeight() > (canvas.getHeight() ?? 0) ||
            obj.getScaledWidth() > (canvas.getWidth() ?? 0)
          ) {
            return;
          }
      
          obj.setCoords();
      
          const bound = obj.getBoundingRect();
          const objWidth = bound.width;
          const objHeight = bound.height;
      
          if (bound.left < 0) {
            obj.left = 0;
          }
          if (bound.top < 0) {
            obj.top = 0;
          }
          if (bound.left + objWidth > (canvas.getWidth() ?? 0)) {
            obj.left = (canvas.getWidth() ?? 0) - objWidth;
          }
          if (bound.top + objHeight > (canvas.getHeight() ?? 0)) {
            obj.top = (canvas.getHeight() ?? 0) - objHeight;
          }
        });
        
        updateLayers();
    }
  }, [updateLayers, addBackground]);

  // Effect to save state after a modification and a short delay
  useEffect(() => {
    if (isCanvasModified) {
      const handler = setTimeout(() => {
        saveState();
      }, 500);
      return () => clearTimeout(handler);
    }
  }, [isCanvasModified, saveState]);

  return (
    <div className="flex flex-col h-screen bg-background text-foreground font-body">
      <header className="flex items-center justify-between p-4 border-b shadow-sm">
        <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" className="h-8 w-8 text-primary-foreground fill-primary"><path d="M228,80v96a12,12,0,0,1-12,12H40a12,12,0,0,1-12-12V80A12,12,0,0,1,40,68H216A12,12,0,0,1,228,80Zm-24,0H52v96H204Z" opacity="0.2"></path><path d="M216,60H40A20,20,0,0,0,20,80v96a20,20,0,0,0,20,20H216a20,20,0,0,0,20-20V80A20,20,0,0,0,216,60Zm4,116a4,4,0,0,1-4,4H40a4,4,0,0,1-4-4V80a4,4,0,0,1,4-4H216a4,4,0,0,1,4,4Zm-32-80a12,12,0,1,1-12-12A12,12,0,0,1,188,96Zm-36,12a12,12,0,1,1-12-12A12,12,0,0,1,152,108Z"></path></svg>
            <h1 className="text-2xl font-headline font-bold">Canvas Composer</h1>
        </div>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-[380px] p-4 border-r overflow-y-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>1. Canvas Size</CardTitle>
              <CardDescription>Set your design dimensions in centimeters.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="width">Width (cm)</Label>
                  <Input id="width" name="width" type="number" step="0.1" value={lienzoInput.width} onChange={(e) => setLienzoInput({...lienzoInput, width: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="height">Height (cm)</Label>
                  <Input id="height" name="height" type="number" step="0.1" value={lienzoInput.height} onChange={(e) => setLienzoInput({...lienzoInput, height: e.target.value})} />
                </div>
              </div>
              <Button onClick={applyCanvasSize} className="w-full mt-4 bg-primary/80 hover:bg-primary text-primary-foreground">Apply Size</Button>
            </CardContent>
          </Card>
          <Separator />
          <Card>
            <CardHeader>
              <CardTitle>2. Add Image</CardTitle>
              <CardDescription>Upload an image to place on the canvas.</CardDescription>
            </CardHeader>
            <CardContent>
              <input type="file" accept="image/jpeg,image/png,image/gif,image/svg+xml" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
              <Button onClick={triggerFileUpload} className="w-full" variant="outline"><Upload /> Upload Image</Button>
            </CardContent>
          </Card>
          
          <Separator />
          <LayerPanel
            canvasRef={fabricCanvasRef}
            objects={canvasObjects}
            onLayerUpdate={() => {
              updateLayers();
              setIsCanvasModified(true);
            }}
          />

          <Separator />
          <Card>
            <CardHeader>
              <CardTitle>3. Export Design</CardTitle>
              <CardDescription>Finalize your design to prepare it for printing.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={handleExport} className="w-full"><Download /> Export for Print</Button>
            </CardContent>
          </Card>
          <Separator />
          {designDataURL && (
            <PrintPreview designDataURL={designDataURL} lienzoCm={lienzoCm} />
          )}
        </aside>
        <main className="flex-1 p-8 flex flex-col items-center justify-center bg-muted/30 relative">
            <div className="absolute top-4 left-4 z-10 flex gap-2">
                <Button variant="outline" size="icon" onClick={zoomIn} title="Zoom In"><ZoomIn/></Button>
                <Button variant="outline" size="icon" onClick={zoomOut} title="Zoom Out"><ZoomOut/></Button>
                <Button variant="outline" size="icon" onClick={handleUndo} title="Undo" disabled={history.undo.length <= 1}><Undo/></Button>
                <Button variant="outline" size="icon" onClick={handleRedo} title="Redo" disabled={history.redo.length === 0}><Redo/></Button>
                <Button variant="destructive" size="icon" onClick={deleteSelected} title="Delete Selected"><Trash2/></Button>
            </div>
          <FabricCanvas sizeCm={lienzoCm} onReady={setCanvas} />
        </main>
      </div>
    </div>
  );
}

    