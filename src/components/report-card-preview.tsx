
"use client";

import React, { useRef } from 'react';
import { Dialog, DialogContent, DialogClose, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ReportCard } from '@/components/report-card';
import { type ReportCardData } from '@/lib/types';
import { Download, Printer, X } from 'lucide-react';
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
       const canvas = await html2canvas(input, {
        scale: Math.max(window.devicePixelRatio, 2),
        useCORS: true,
        logging: false,
        onclone: (document) => {
          const reportCard = document.getElementById('report-card-printable');
          if(reportCard) {
            reportCard.style.transform = 'scale(1)';
            reportCard.style.boxShadow = 'none';
            reportCard.style.border = 'none';
          }
        }
      });
      
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      pdf.save(`${data.studentName.replace(/ /g, '_')}_report_card.pdf`);

    } catch (err) {
        toast({ variant: "destructive", title: "PDF Generation Failed", description: "An error occurred while creating the PDF." });
        console.error("PDF generation error:", err);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-screen h-screen max-w-full max-h-full p-0 m-0 flex flex-col bg-muted/50">
        <DialogTitle className="sr-only">Report Card Preview</DialogTitle>
        <header className="bg-background/80 backdrop-blur-sm p-2 pr-4 border-b sticky top-0 z-50 flex items-center justify-end gap-2">
            <Button variant="outline" onClick={handlePrint}><Printer className="mr-2 h-4 w-4"/> Print</Button>
            <Button onClick={handleDownloadPdf}><Download className="mr-2 h-4 w-4"/> Download PDF</Button>
            <DialogClose asChild>
                <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)}><X/></Button>
            </DialogClose>
        </header>
        <div className="flex-grow overflow-auto p-4 md:p-8">
          <div className="mx-auto" style={{ width: '210mm' }}>
            <ReportCard ref={reportCardRef} data={data} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
