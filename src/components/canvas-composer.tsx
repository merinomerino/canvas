"use client";

import { useState, useRef, useCallback } from 'react';
import type { fabric } from 'fabric';
import dynamic from 'next/dynamic';
import { Download, Upload, ZoomIn, ZoomOut, Redo, Undo } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { PrintPreview } from './print-preview';
import { useToast } from "@/hooks/use-toast";

const FabricCanvas = dynamic(() => import('./fabric-canvas').then(mod => mod.FabricCanvas), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-muted/50 rounded-lg flex items-center justify-center animate-pulse">Loading Canvas...</div>
});

export function CanvasComposer() {
  const [lienzoCm, setLienzoCm] = useState({ width: 8.5, height: 11 });
  const [lienzoInput, setLienzoInput] = useState({ width: '8.5', height: '11' });
  const [designDataURL, setDesignDataURL] = useState<string | null>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleLienzoInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLienzoInput({ ...lienzoInput, [e.target.name]: e.target.value });
  };

  const applyCanvasSize = () => {
    const width = parseFloat(lienzoInput.width);
    const height = parseFloat(lienzoInput.height);
    if (!isNaN(width) && !isNaN(height) && width > 0 && height > 0) {
      setLienzoCm({ width, height });
      setDesignDataURL(null); // Reset print preview when canvas size changes
    } else {
      toast({
        variant: "destructive",
        title: "Invalid Dimensions",
        description: "Please enter valid numbers for width and height.",
      })
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log("handleImageUpload triggered");
    const file = e.target.files?.[0];
    const fabricCanvas = fabricCanvasRef.current;

    if (!file) {
      console.log("No file selected");
      return;
    }
    if(!fabricCanvas) {
      console.log("Fabric canvas not ready");
      return;
    }

    console.log("File selected:", file.name, file.type);

    const validImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/svg+xml'];
    if (!validImageTypes.includes(file.type)) {
      console.log("Invalid file type");
      toast({
        variant: "destructive",
        title: "Invalid File Type",
        description: "Please upload a valid image file (jpg, png, gif, svg).",
      });
      if (e.target) e.target.value = '';
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (f) => {
      console.log("FileReader onload event");
      const data = f.target?.result as string;
      if (!data) {
        console.log("FileReader result is empty");
        return;
      }
      console.log("Image data URL created, length:", data.length);
      fabric.Image.fromURL(data, (img) => {
        console.log("fabric.Image.fromURL callback executed");
        if (!img) {
            console.error("Failed to create fabric.Image object");
            return;
        }
        const canvasWidth = fabricCanvas.getWidth() ?? 0;
        const canvasHeight = fabricCanvas.getHeight() ?? 0;
        console.log("Canvas dimensions:", canvasWidth, "x", canvasHeight);

        img.scaleToWidth(canvasWidth * 0.8);
        if (img.getScaledHeight() > canvasHeight * 0.8) {
          img.scaleToHeight(canvasHeight * 0.8);
        }
        console.log("Image scaled");

        fabricCanvas.add(img);
        console.log("Image added to canvas");
        fabricCanvas.centerObject(img);
        console.log("Image centered");
        fabricCanvas.setActiveObject(img);
        console.log("Image set as active object");
        fabricCanvas.requestRenderAll();
        console.log("Canvas re-rendered");
      }, { crossOrigin: 'anonymous' });
    };
    reader.onerror = (error) => {
        console.error("FileReader error:", error);
    };
    reader.readAsDataURL(file);
    console.log("FileReader.readAsDataURL called");
    if (e.target) e.target.value = '';
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleExport = () => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas || fabricCanvas.getObjects().length === 0) {
      toast({
        variant: "destructive",
        title: "Canvas is Empty",
        description: "Add an image to the canvas before exporting.",
      });
      return;
    }
    const dataURL = fabricCanvas.toDataURL({
      format: 'png',
      quality: 1.0,
      multiplier: 300 / 96,
    });
    setDesignDataURL(dataURL);
    toast({
      title: "Design Exported",
      description: "Your design is ready for print preview.",
    });
  };
  
  const zoomIn = () => {
    const canvas = fabricCanvasRef.current;
    if (canvas) canvas.setZoom(canvas.getZoom() * 1.1);
  };
  const zoomOut = () => {
    const canvas = fabricCanvasRef.current;
    if (canvas) canvas.setZoom(canvas.getZoom() / 1.1);
  };
  
  const setCanvas = useCallback((canvas: fabric.Canvas | null) => {
    fabricCanvasRef.current = canvas;
  }, []);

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
                  <Input id="width" name="width" type="number" step="0.1" value={lienzoInput.width} onChange={handleLienzoInputChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="height">Height (cm)</Label>
                  <Input id="height" name="height" type="number" step="0.1" value={lienzoInput.height} onChange={handleLienzoInputChange} />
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
                <Button variant="outline" size="icon" onClick={zoomIn}><ZoomIn/></Button>
                <Button variant="outline" size="icon" onClick={zoomOut}><ZoomOut/></Button>
            </div>
          <FabricCanvas sizeCm={lienzoCm} onReady={setCanvas} />
        </main>
      </div>
    </div>
  );
}
