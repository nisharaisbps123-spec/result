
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
      color: "hsl(var(--primary))",
    },
  } satisfies ChartConfig;

  return (
    <div ref={ref} id="report-card-printable" className="bg-white text-black font-body p-8 shadow-lg border border-gray-200" style={{ width: '210mm', height: '297mm', fontFamily: "'PT Sans', sans-serif" }}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <header className="flex items-center justify-between pb-4 border-b-2 border-gray-400">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={schoolLogo || defaultLogo} alt="School Logo" />
              <AvatarFallback><School className="h-10 w-10 text-gray-600"/></AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-4xl font-extrabold text-primary" style={{ fontFamily: "'Playfair Display', serif" }}>{data.schoolName}</h1>
              <p className="text-gray-600">{data.schoolLocation}</p>
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-2xl font-bold text-accent" style={{ fontFamily: "'Playfair Display', serif" }}>REPORT CARD</h2>
            <p className="text-lg font-semibold">{examType} Examination</p>
          </div>
        </header>

        {/* Student Info */}
        <section className="my-6 p-4 border-2 border-gray-200 rounded-lg">
          <div className="flex items-center gap-6">
            <Avatar className="h-28 w-28 border-2 border-primary">
                <AvatarImage src={studentPhoto} alt="Student Photo" />
                <AvatarFallback><User className="h-14 w-14 text-gray-500"/></AvatarFallback>
            </Avatar>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm w-full">
              <div className="flex"><strong className="w-28">Student's Name:</strong><span>{studentName}</span></div>
              <div className="flex"><strong className="w-28">Parent's Name:</strong><span>{parentName}</span></div>
              <div className="flex"><strong className="w-28">Class:</strong><span>{className}</span></div>
              <div className="flex"><strong className="w-28">Roll No:</strong><span>{rollNumber}</span></div>
              <div className="flex col-span-2"><strong className="w-28">Attendance:</strong><span>{presentDays} / {totalWorkingDays} days ({attendancePercentage.toFixed(2)}%)</span></div>
            </div>
          </div>
        </section>

        {/* Marks Table */}
        <section className="flex-grow">
          <h3 className="text-xl font-bold mb-2 text-primary" style={{ fontFamily: "'Playfair Display', serif" }}>Academic Performance</h3>
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-100">
                <TableHead className="w-[200px]">Subject</TableHead>
                <TableHead>Written</TableHead>
                <TableHead>Assignment</TableHead>
                <TableHead>Practical</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Max Marks</TableHead>
                <TableHead>Grade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subjects.map((subject, index) => {
                const total = (subject.writtenMarks || 0) + (subject.assignmentMarks || 0) + (subject.practicalMarks || 0);
                const grade = getGrade(subject.maxMarks > 0 ? (total / subject.maxMarks) * 100 : 0);
                return (
                <TableRow key={index}>
                  <TableCell className="font-medium">{subject.subjectName}</TableCell>
                  <TableCell>{subject.writtenMarks ?? '-'}</TableCell>
                  <TableCell>{subject.assignmentMarks ?? '-'}</TableCell>
                  <TableCell>{subject.practicalMarks ?? '-'}</TableCell>
                  <TableCell>{total}</TableCell>
                  <TableCell>{subject.maxMarks}</TableCell>
                  <TableCell className="font-semibold">{grade}</TableCell>
                </TableRow>
              )})}
            </TableBody>
            <TableFooter>
                <TableRow className="bg-gray-100 font-bold">
                    <TableCell colSpan={4}>Grand Total</TableCell>
                    <TableCell>{grandTotal}</TableCell>
                    <TableCell>{totalMaxMarks}</TableCell>
                    <TableCell>{overallGrade}</TableCell>
                </TableRow>
            </TableFooter>
          </Table>
        </section>

        {/* Graph and Remarks */}
        <section className="grid grid-cols-2 gap-6 mt-4">
          <div className="h-48">
             <h3 className="text-lg font-bold mb-2 text-primary" style={{ fontFamily: "'Playfair Display', serif" }}>Performance Graph</h3>
            <ChartContainer config={chartConfig} className="w-full h-full">
              <ResponsiveContainer>
                <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tickFormatter={(value) => `${value}%`} tick={{ fontSize: 10 }} />
                   <Tooltip cursor={{fill: 'hsl(var(--muted))'}} content={<ChartTooltipContent />} />
                  <Bar dataKey="percentage" fill="hsl(var(--primary))" radius={4} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
          <div>
            <h3 className="text-lg font-bold mb-2 text-primary" style={{ fontFamily: "'Playfair Display', serif" }}>Teacher's Remarks</h3>
            <div className="border p-2 rounded-md text-sm h-40 overflow-auto">{remarks || 'N/A'}</div>
          </div>
        </section>
        
        {/* Footer */}
        <footer className="mt-auto pt-8">
            <div className="flex justify-between items-end text-sm">
                <div className="text-center">
                    <hr className="border-black w-40 mb-1"/>
                    <p>Class Teacher Signature</p>
                </div>
                <div className="text-center">
                    <p className="font-bold">{overallPercentage.toFixed(2)}%</p>
                    <p className="font-bold text-lg">Grade: {overallGrade}</p>
                </div>
                <div className="text-center">
                    <hr className="border-black w-40 mb-1"/>
                    <p>Principal Signature</p>
                </div>
            </div>
        </footer>
      </div>
    </div>
  );
});

ReportCard.displayName = 'ReportCard';
