"use client";

import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

import { PAPER_SIZES_IN, calculateCopies } from '@/lib/paperSizes';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { FileDown, Image as ImageIcon } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { inToCm } from '@/lib/conversions';

interface PrintPreviewProps {
  designDataURL: string;
  designCm: { width: number; height: number };
}

export function PrintPreview({ designDataURL, designCm }: PrintPreviewProps) {
  const [paperType, setPaperType] = useState<keyof typeof PAPER_SIZES_IN>('letter');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [copies, setCopies] = useState({ cols: 0, rows: 0, total: 0 });
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const calculatedCopies = calculateCopies(designCm, paperType, orientation);
    setCopies(calculatedCopies);

    console.log('--- Print Preview Calculation ---');
    const paperIn = PAPER_SIZES_IN[paperType];
    const paperWidthIn = orientation === 'portrait' ? paperIn.width : paperIn.height;
    const paperHeightIn = orientation === 'portrait' ? paperIn.height : paperIn.width;
    console.log(`Paper: ${paperIn.name} (${orientation})`);
    console.log(`Paper Dimensions (in): ${paperWidthIn.toFixed(2)}in x ${paperHeightIn.toFixed(2)}in`);
    console.log(`Paper Dimensions (cm): ${inToCm(paperWidthIn).toFixed(2)}cm x ${inToCm(paperHeightIn).toFixed(2)}cm`);
    console.log(`Design Dimensions (cm): ${designCm.width.toFixed(2)}cm x ${designCm.height.toFixed(2)}cm`);
    console.log('Calculation Result:', calculatedCopies);

  }, [designCm, paperType, orientation]);
  
  const createPdf = async () => {
    setIsExporting(true);
    const sourceDiv = document.getElementById('print-source');
    if (!sourceDiv) {
      toast({
        variant: "destructive",
        title: "Export Error",
        description: "Could not find the content to export.",
      })
      setIsExporting(false);
      return;
    }

    try {
      const canvas = await html2canvas(sourceDiv, {
        scale: 3, // for high resolution
        useCORS: true,
        backgroundColor: null,
      });

      const imgData = canvas.toDataURL('image/png');
      const paperDetails = PAPER_SIZES_IN[paperType];
      
      const pdf = new jsPDF({
        orientation: orientation,
        unit: 'in',
        format: orientation === 'portrait' 
          ? [paperDetails.width, paperDetails.height] 
          : [paperDetails.height, paperDetails.width],
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('canvas-composer-print.pdf');

      toast({
        title: "PDF Exported Successfully!",
        description: "Your print-ready PDF has been downloaded.",
      })
    } catch (error) {
      console.error("Error exporting PDF:", error);
      toast({
        variant: "destructive",
        title: "PDF Export Failed",
        description: "An unexpected error occurred. Please try again.",
      })
    } finally {
      setIsExporting(false);
    }
  };
  
  const paperDetails = paperType 
    ? (orientation === 'portrait' 
      ? { width: PAPER_SIZES_IN[paperType].width, height: PAPER_SIZES_IN[paperType].height } 
      : { width: PAPER_SIZES_IN[paperType].height, height: PAPER_SIZES_IN[paperType].width })
    : { width: 1, height: 1 };

    const designAspectRatio = designCm.width > 0 ? designCm.width / designCm.height : 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle>4. Print Preview</CardTitle>
        <CardDescription>Arrange your design on paper and export to PDF.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
            <div>
                <Label>Paper Size</Label>
                <Select value={paperType} onValueChange={(v) => setPaperType(v as keyof typeof PAPER_SIZES_IN)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select paper" />
                    </SelectTrigger>
                    <SelectContent>
                        {Object.entries(PAPER_SIZES_IN).map(([key, { name }]) => (
                        <SelectItem key={key} value={key}>{name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <div>
                <Label>Orientation</Label>
                <RadioGroup value={orientation} onValueChange={(v) => setOrientation(v as 'portrait' | 'landscape')} className="flex items-center space-x-4 pt-2">
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="portrait" id="portrait" />
                        <Label htmlFor="portrait">Portrait</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="landscape" id="landscape" />
                        <Label htmlFor="landscape">Landscape</Label>
                    </div>
                </RadioGroup>
            </div>
        </div>

        <p className="text-sm text-center text-muted-foreground font-medium">
          {copies.total} copies ({copies.cols} columns x {copies.rows} rows)
        </p>

        <div 
          className="border rounded-lg p-1 bg-card-foreground/5"
        >
            <div
                id="print-preview-grid"
                className="grid bg-white"
                style={{
                    aspectRatio: `${paperDetails.width} / ${paperDetails.height}`,
                    gridTemplateColumns: `repeat(${copies.cols}, 1fr)`,
                    gridTemplateRows: `repeat(${copies.rows}, 1fr)`,
                    gap: '1px',
                }}
            >
                {copies.total > 0 && Array.from({ length: copies.total }).map((_, idx) => (
                    <div
                    key={idx}
                    className="flex items-center justify-center bg-white p-0.5"
                    style={{
                      aspectRatio: `${designAspectRatio}`,
                    }}
                  >
                    <img
                      src={designDataURL}
                      alt={`design copy ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ))}
                {copies.total === 0 && (
                    <div className="flex col-span-full row-span-full items-center justify-center text-muted-foreground text-sm p-4">
                        <ImageIcon className="mr-2 h-4 w-4"/>
                        Design does not fit on this paper size.
                    </div>
                )}
            </div>
        </div>

        <Button onClick={createPdf} disabled={isExporting || copies.total === 0} className="w-full bg-accent/80 hover:bg-accent text-accent-foreground">
          <FileDown className="mr-2 h-4 w-4" />
          {isExporting ? 'Exporting...' : 'Export to PDF'}
        </Button>
      </CardContent>

      {/* Hidden div for html2canvas to capture, sized for quality */}
      <div id="print-source" className="fixed -left-[9999px] -top-[9999px]" style={{ width: '1024px' }}>
         <div
            className="grid"
            style={{
                width: '1024px',
                height: `${1024 * (paperDetails.height / paperDetails.width)}px`,
                gridTemplateColumns: `repeat(${copies.cols}, 1fr)`,
                gridTemplateRows: `repeat(${copies.rows}, 1fr)`,
            }}
        >
            {Array.from({ length: copies.total }).map((_, idx) => (
                <div key={idx} style={{ padding: '2px', boxSizing: 'border-box', background: 'white' }}>
                    <img
                        src={designDataURL}
                        alt=""
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain'
                        }}
                    />
                </div>
            ))}
        </div>
      </div>
    </Card>
  );
}
