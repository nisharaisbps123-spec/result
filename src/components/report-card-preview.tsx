
"use client";

import React, { useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ReportCard } from '@/components/report-card';
import { type ReportCardData } from '@/lib/types';
import { Download, Printer } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useToast } from "@/hooks/use-toast";

interface ReportCardPreviewProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  data: ReportCardData;
}

export function ReportCardPreview({ isOpen, onOpenChange, data }: ReportCardPreviewProps) {
  const reportCardRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    const input = reportCardRef.current;
    if (!input) {
      toast({ variant: "destructive", title: "Error", description: "Could not find report card element." });
      return;
    }
    
    toast({ title: "Generating PDF...", description: "Please wait a moment. This may take a few seconds." });

    try {
      // Temporarily apply a class to the report card for PDF generation
      input.classList.add('pdf-render');

      const canvas = await html2canvas(input, {
        scale: 3, // Higher scale for better quality
        useCORS: true,
        logging: false, // Suppress logging in console
      });
      
      // Remove the class after rendering
      input.classList.remove('pdf-render');

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      // A4 ratio
      const a4Ratio = 297 / 210;
      let imgWidth = pdfWidth;
      let imgHeight = imgWidth * a4Ratio;

      if (imgHeight > pdfHeight) {
          imgHeight = pdfHeight;
          imgWidth = imgHeight / a4Ratio;
      }

      const x = (pdfWidth - imgWidth) / 2;
      const y = 0;

      pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);
      pdf.save(`${data.studentName.replace(/ /g, '_')}_report_card.pdf`);

    } catch (err) {
        toast({ variant: "destructive", title: "PDF Generation Failed", description: "An error occurred while creating the PDF." });
        console.error("PDF generation error:", err);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[95vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Report Card Preview</DialogTitle>
          <DialogDescription>
            This is a preview of the generated report card for {data.studentName}. You can download or print it.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-grow overflow-auto bg-muted/30 p-4 rounded-md">
          <div className="mx-auto" style={{ width: '210mm', transform: 'scale(0.9)', transformOrigin: 'top center' }}>
            <ReportCard ref={reportCardRef} data={data} />
          </div>
        </div>
        <DialogFooter className="mt-4 sm:justify-end">
          <Button variant="outline" onClick={handlePrint}><Printer className="mr-2 h-4 w-4"/> Print</Button>
          <Button onClick={handleDownloadPdf}><Download className="mr-2 h-4 w-4"/> Download PDF</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
