
"use client";

import React, { forwardRef, useMemo } from 'react';
import Image from 'next/image';
import { type ReportCardData } from '@/lib/types';
import { getGrade } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { User, School } from 'lucide-react';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

interface ReportCardProps {
  data: ReportCardData;
}

export const ReportCard = forwardRef<HTMLDivElement, ReportCardProps>(({ data }, ref) => {
  const { schoolLogo, studentPhoto, ...restData } = data;
  const { studentName, parentName, className, rollNumber, examType, totalWorkingDays, presentDays, subjects, remarks } = restData;

  const defaultLogo = PlaceHolderImages.find(img => img.id === 'school-logo')?.imageUrl;
  
  const { grandTotal, totalMaxMarks, overallPercentage, overallGrade, attendancePercentage } = useMemo(() => {
    const grandTotal = subjects.reduce((acc, subject) => acc + (subject.writtenMarks || 0) + (subject.assignmentMarks || 0) + (subject.practicalMarks || 0), 0);
    const totalMaxMarks = subjects.reduce((acc, subject) => acc + (subject.maxMarks || 0), 0);
    const overallPercentage = totalMaxMarks > 0 ? (grandTotal / totalMaxMarks) * 100 : 0;
    const overallGrade = getGrade(overallPercentage);
    const attendancePercentage = totalWorkingDays > 0 ? (presentDays / totalWorkingDays) * 100 : 0;
    return { grandTotal, totalMaxMarks, overallPercentage, overallGrade, attendancePercentage };
  }, [subjects, totalWorkingDays, presentDays]);

  const chartData = subjects.map(subject => {
    const totalMarks = (subject.writtenMarks || 0) + (subject.assignmentMarks || 0) + (subject.practicalMarks || 0);
    const percentage = subject.maxMarks > 0 ? (totalMarks / subject.maxMarks) * 100 : 0;
    return { name: subject.subjectName, percentage: parseFloat(percentage.toFixed(2)) };
  });

  const chartConfig = {
    percentage: {
      label: "Percentage",
    },
    Maths: { color: "hsl(var(--chart-1))" },
    Science: { color: "hsl(var(--chart-2))" },
    English: { color: "hsl(var(--chart-3))" },
    History: { color: "hsl(var(--chart-4))" },
    Geography: { color: "hsl(var(--chart-5))" },
  } satisfies ChartConfig;

  return (
    <div ref={ref} id="report-card-printable" className="bg-white text-black font-body p-8 shadow-lg border border-gray-200 relative" style={{ width: '210mm', height: '297mm', fontFamily: "'Inter', sans-serif" }}>
      <div className="report-card-watermark">S.B PUBLIC SCHOOL</div>
      <div className="flex flex-col h-full">
        {/* Header */}
        <header className="flex items-center justify-between pb-4 border-b-2 border-gray-400">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={schoolLogo || defaultLogo} alt="School Logo" />
              <AvatarFallback><School className="h-10 w-10 text-gray-600"/></AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-extrabold text-primary font-headline tracking-wide">{data.schoolName}</h1>
              <p className="text-gray-600 text-sm">{data.schoolLocation}</p>
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-bold text-accent font-headline tracking-wide" style={{ letterSpacing: '0.1em' }}>REPORT CARD</h2>
            <p className="text-base font-semibold">{examType} Examination</p>
          </div>
        </header>

        {/* Student Info */}
        <section className="my-3 p-3 border-2 border-gray-200 rounded-lg">
          <div className="flex items-start gap-4">
            <Avatar className="h-24 w-24 border-2 border-primary shrink-0">
                <AvatarImage src={studentPhoto} alt="Student Photo" />
                <AvatarFallback><User className="h-12 w-12 text-gray-500"/></AvatarFallback>
            </Avatar>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs w-full">
              <div>
                <strong className="text-[10px] font-semibold text-gray-600">Student's Name:</strong>
                <p className="text-[11px]">{studentName}</p>
              </div>
               <div>
                <strong className="text-[10px] font-semibold text-gray-600">Parent's Name:</strong>
                <p className="text-[11px]">{parentName}</p>
              </div>
              <div>
                <strong className="text-[10px] font-semibold text-gray-600">Class:</strong>
                <p className="text-[11px]">{className}</p>
              </div>
              <div>
                <strong className="text-[10px] font-semibold text-gray-600">Roll No:</strong>
                <p className="text-[11px]">{rollNumber}</p>
              </div>
               <div className="col-span-2">
                <strong className="text-[10px] font-semibold text-gray-600">Attendance:</strong>
                <p className="text-[11px]">{presentDays} / {totalWorkingDays} days ({attendancePercentage.toFixed(2)}%)</p>
              </div>
            </div>
          </div>
        </section>

        {/* Marks Table */}
        <section className="flex-grow">
          <h3 className="text-sm font-bold mb-2 text-primary font-headline">Academic Performance</h3>
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-100">
                <TableHead className="w-[150px] text-[10px]">Subject</TableHead>
                <TableHead className="text-[10px] text-center">Written</TableHead>
                <TableHead className="text-[10px] text-center">Assignment</TableHead>
                <TableHead className="text-[10px] text-center">Practical</TableHead>
                <TableHead className="text-[10px] text-center">Total</TableHead>
                <TableHead className="text-[10px] text-center">Max Marks</TableHead>
                <TableHead className="text-[10px] text-center">Grade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subjects.map((subject, index) => {
                const total = (subject.writtenMarks || 0) + (subject.assignmentMarks || 0) + (subject.practicalMarks || 0);
                const grade = getGrade(subject.maxMarks > 0 ? (total / subject.maxMarks) * 100 : 0);
                return (
                <TableRow key={index}>
                  <TableCell className="font-medium text-[10px] py-1">{subject.subjectName}</TableCell>
                  <TableCell className="text-[10px] py-1 text-center">{subject.writtenMarks ?? '-'}</TableCell>
                  <TableCell className="text-[10px] py-1 text-center">{subject.assignmentMarks ?? '-'}</TableCell>
                  <TableCell className="text-[10px] py-1 text-center">{subject.practicalMarks ?? '-'}</TableCell>
                  <TableCell className="text-[10px] py-1 text-center">{total}</TableCell>
                  <TableCell className="text-[10px] py-1 text-center">{subject.maxMarks}</TableCell>
                  <TableCell className="font-semibold text-[10px] py-1 text-center">{grade}</TableCell>
                </TableRow>
              )})}
            </TableBody>
            <TableFooter>
                <TableRow className="bg-gray-100 font-bold">
                    <TableCell colSpan={4} className="text-[10px]">Grand Total</TableCell>
                    <TableCell className="text-[10px] text-center">{grandTotal}</TableCell>
                    <TableCell className="text-[10px] text-center">{totalMaxMarks}</TableCell>
                    <TableCell className="text-[10px] text-center">{overallGrade}</TableCell>
                </TableRow>
            </TableFooter>
          </Table>
        </section>

        {/* Graph and Remarks */}
        <section className="grid grid-cols-2 gap-6 mt-3">
          <div className="h-40">
             <h3 className="text-sm font-bold mb-1 text-primary font-headline">Performance Graph</h3>
            <ChartContainer config={chartConfig} className="w-full h-full">
              <ResponsiveContainer>
                <BarChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                  <YAxis domain={[0, 100]} tickFormatter={(value) => `${value}%`} tick={{ fontSize: 9 }} />
                   <Tooltip cursor={{fill: 'hsl(var(--muted))'}} content={<ChartTooltipContent />} />
                  <Bar dataKey="percentage" radius={4}>
                    {chartData.map((entry, index) => {
                      const colorKey = `chart-${(index % 5) + 1}` as 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5';
                      return <div key={`cell-${index}`} style={{ backgroundColor: `hsl(var(--${colorKey}))` }} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
          <div>
            <h3 className="text-sm font-bold mb-1 text-primary font-headline">Teacher's Remarks</h3>
            <div className="border p-2 rounded-md text-[10px] h-36 overflow-auto leading-relaxed" style={{lineHeight: '1.4'}}>{remarks || 'N/A'}</div>
          </div>
        </section>
        
        {/* Footer */}
        <footer className="mt-auto pt-4">
            <div className="flex justify-between items-end text-xs">
                <div className="text-center">
                    <hr className="border-black w-32 mb-1"/>
                    <p className="text-[10px]">Class Teacher Signature</p>
                </div>
                <div className="text-center">
                    <p className="font-bold text-xs">{overallPercentage.toFixed(2)}%</p>
                    <p className="font-bold text-sm">Grade: {overallGrade}</p>
                </div>
                <div className="text-center">
                    <hr className="border-black w-32 mb-1"/>
                    <p className="text-[10px]">Principal Signature</p>
                </div>
            </div>
        </footer>
      </div>
    </div>
  );
});

ReportCard.displayName = 'ReportCard';

    
