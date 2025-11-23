
"use client";

import React, { forwardRef, useMemo } from 'react';
import Image from 'next/image';
import { type ReportCardData } from '@/lib/types';
import { getGrade } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { User, School } from 'lucide-react';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

interface ReportCardProps {
  data: ReportCardData;
}

export const ReportCard = forwardRef<HTMLDivElement, ReportCardProps>(({ data }, ref) => {
  const { schoolLogo, studentPhoto, ...restData } = data;
  const { studentName, parentName, className, rollNumber, examType, totalWorkingDays, presentDays, subjects, remarks, schoolPhone, rank, dateOfBirth } = restData;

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
  } satisfies ChartConfig;

  const chartColors = [
    'hsl(var(--chart-1))', // Orange
    'hsl(var(--chart-2))', // Green
    'hsl(var(--chart-3))', // Red
    'hsl(var(--chart-4))', // Lighter Orange
    'hsl(var(--chart-5))', // Lighter Red
  ];

  const formattedDob = dateOfBirth ? new Date(dateOfBirth).toLocaleDateString('en-GB') : 'N/A';

  return (
    <div ref={ref} id="report-card-printable" className="bg-white text-black font-body p-8 shadow-lg border-4 border-red-500 relative" style={{ width: '210mm', height: '297mm', fontFamily: "'Inter', sans-serif" }}>
      <div className="report-card-watermark">S.B PUBLIC SCHOOL</div>
      <div className="flex flex-col h-full">
        {/* Header */}
        <header className="flex flex-col items-center justify-center pb-2 border-b-2 border-gray-400 text-center">
            <Avatar className="h-16 w-16 mb-1">
              <AvatarImage src={schoolLogo || defaultLogo} alt="School Logo" />
              <AvatarFallback><School className="h-8 w-8 text-gray-600"/></AvatarFallback>
            </Avatar>
            <h1 className="text-3xl font-extrabold text-primary font-headline tracking-wide">{data.schoolName}</h1>
            <p className="text-gray-600 text-sm font-medium">{data.schoolLocation}</p>
            <p className="text-gray-600 text-xs font-medium">{data.schoolPhone}</p>
            <h2 className="text-xl font-bold text-accent font-headline tracking-wide mt-1">{examType} Examination</h2>
            <p className="text-base font-semibold">Report Card</p>
        </header>

        {/* Student Info */}
        <section className="my-3 p-3 border-2 border-gray-200 rounded-lg">
          <div className="flex items-start gap-4">
            <Avatar className="h-24 w-24 border-2 border-primary shrink-0 rounded-md">
                <AvatarImage src={studentPhoto} alt="Student Photo" />
                <AvatarFallback className="rounded-md"><User className="h-12 w-12 text-gray-500"/></AvatarFallback>
            </Avatar>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-1 text-xs w-full">
              <div className="md:col-span-3 grid grid-cols-[max-content,1fr] items-center">
                <strong className="text-[10px] font-semibold text-gray-600 text-right pr-2">Student's Name:</strong>
                <p className="text-[11px] font-medium tracking-wide">{studentName}</p>
              </div>
              <div className="md:col-span-3 grid grid-cols-[max-content,1fr] items-center">
                <strong className="text-[10px] font-semibold text-gray-600 text-right pr-2">Parent's Name:</strong>
                <p className="text-[11px] tracking-wide">{parentName}</p>
              </div>
              
              <div className="grid grid-cols-[max-content,1fr] items-center">
                <strong className="text-[10px] font-semibold text-gray-600 text-right pr-2">Class:</strong>
                <p className="text-[11px]">{className}</p>
              </div>
              
              <div className="grid grid-cols-[max-content,1fr] items-center">
                <strong className="text-[10px] font-semibold text-gray-600 text-right pr-2">Roll No:</strong>
                <p className="text-[11px]">{rollNumber}</p>
              </div>

              <div className="grid grid-cols-[max-content,1fr] items-center">
                <strong className="text-[10px] font-semibold text-gray-600 text-right pr-2">D.O.B:</strong>
                <p className="text-[11px]">{formattedDob}</p>
              </div>

              <div className="grid grid-cols-[max-content,1fr] items-center">
                <strong className="text-[10px] font-semibold text-gray-600 text-right pr-2">Rank:</strong>
                <p className="text-[11px]">{rank || 'N/A'}</p>
              </div>
              
              <div className="md:col-span-3 grid grid-cols-[max-content,1fr] items-center">
                <strong className="text-[10px] font-semibold text-gray-600 text-right pr-2">Attendance:</strong>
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
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
          <div>
            <h3 className="text-sm font-bold mb-1 text-primary font-headline">Teacher's Remarks</h3>
            <div className="border p-2 rounded-md text-[10px] h-36 overflow-auto" style={{lineHeight: '1.4'}}>{remarks || 'N/A'}</div>
          </div>
        </section>
        
        {/* Footer */}
        <footer className="mt-auto pt-4">
            <div className="flex justify-between items-end text-xs">
                <div className="text-center">
                    <hr className="border-black w-32 mb-1"/>
                    <p className="text-[10px]">Class Teacher Signature</p>
                </div>
                <div className="text-center p-2 rounded-md bg-yellow-100 border border-yellow-300">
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

    
    
