
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { reportCardSchema, type ReportCardData, type Subject } from '@/lib/types';
import { getGrade } from '@/lib/utils';
import { getAiRemarks } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlusCircle, Trash2, Sparkles, Loader2, Upload, School, User } from 'lucide-react';
import { ReportCardPreview } from '@/components/report-card-preview';
import { useToast } from "@/hooks/use-toast";

const initialSubject: Omit<Subject, 'id'> = {
  subjectName: '',
  writtenMarks: '' as any,
  assignmentMarks: '' as any,
  practicalMarks: '' as any,
  maxMarks: 100,
};

export function ReportForm() {
  const [reportData, setReportData] = useState<ReportCardData | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isGeneratingRemarks, setIsGeneratingRemarks] = useState(false);
  const { toast } = useToast();

  const [studentPhotoPreview, setStudentPhotoPreview] = useState<string>('');
  const [schoolLogoPreview, setSchoolLogoPreview] = useState<string>('');

  const form = useForm<ReportCardData>({
    resolver: zodResolver(reportCardSchema),
    defaultValues: {
      schoolName: 'S.B PUBLIC SCHOOL',
      schoolLocation: 'Bhawanipur, Jairampur',
      schoolPhone: '9648796060, 9140217658',
      schoolLogo: null,
      studentName: '',
      parentName: '',
      dateOfBirth: '',
      className: '',
      rollNumber: '',
      rank: '',
      examType: 'Annual',
      studentPhoto: null,
      totalWorkingDays: 0,
      presentDays: 0,
      remarks: '',
      subjects: [{ ...initialSubject, id: crypto.randomUUID() }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "subjects",
  });

  const watchSubjects = form.watch('subjects');
  const [totalWorkingDays, presentDays, studentName, className] = form.watch(['totalWorkingDays', 'presentDays', 'studentName', 'className']);

  const { grandTotal, totalMaxMarks, overallPercentage, overallGrade, attendancePercentage } = useMemo(() => {
    const grandTotal = watchSubjects.reduce((acc, subject) => {
      return acc + (Number(subject.writtenMarks) || 0) + (Number(subject.assignmentMarks) || 0) + (Number(subject.practicalMarks) || 0);
    }, 0);

    const totalMaxMarks = watchSubjects.reduce((acc, subject) => acc + (Number(subject.maxMarks) || 0), 0);
    const overallPercentage = totalMaxMarks > 0 ? (grandTotal / totalMaxMarks) * 100 : 0;
    const overallGrade = getGrade(overallPercentage);
    const attendancePercentage = totalWorkingDays > 0 ? (presentDays / totalWorkingDays) * 100 : 0;

    return { grandTotal, totalMaxMarks, overallPercentage, overallGrade, attendancePercentage };
  }, [watchSubjects, totalWorkingDays, presentDays]);

  const handleGenerateRemarks = async () => {
    setIsGeneratingRemarks(true);
    const result = await getAiRemarks({
      studentName: studentName || 'the student',
      className: className || 'this class',
      overallPercentage: overallPercentage || 0,
    });
    if (result.remarks) {
      form.setValue('remarks', result.remarks);
      toast({ title: 'Success', description: 'AI remarks have been generated.' });
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.error });
    }
    setIsGeneratingRemarks(false);
  };

  const handleStudentPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setStudentPhotoPreview(reader.result as string);
        form.setValue('studentPhoto', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSchoolLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSchoolLogoPreview(reader.result as string);
        form.setValue('schoolLogo', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };


  const onSubmit = (data: ReportCardData) => {
    if (data.presentDays > data.totalWorkingDays) {
      form.setError("presentDays", { type: "manual", message: "Present days cannot be more than total working days." });
      return;
    }
    const processedData = {
        ...data,
        studentPhoto: studentPhotoPreview,
        schoolLogo: schoolLogoPreview,
    };
    setReportData(processedData as ReportCardData);
    setIsPreviewOpen(true);
  };

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>School Information</CardTitle>
              <CardDescription>This information will appear on every report card.</CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-6 items-center">
              <div>
                <FormField
                  control={form.control}
                  name="schoolName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>School Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="schoolLocation"
                  render={({ field }) => (
                    <FormItem className="mt-4">
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="schoolPhone"
                  render={({ field }) => (
                    <FormItem className="mt-4">
                      <FormLabel>Phone Numbers</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                  control={form.control}
                  name="schoolLogo"
                  render={({ field }) => (
                     <FormItem className="flex flex-col items-center justify-center">
                      <FormLabel>School Logo</FormLabel>
                      <FormControl>
                          <Avatar className="h-24 w-24">
                              <AvatarImage src={schoolLogoPreview} alt="School Logo" />
                              <AvatarFallback><School className="h-10 w-10"/></AvatarFallback>
                          </Avatar>
                      </FormControl>
                      <Input id="school-logo-upload" type="file" accept="image/*" onChange={handleSchoolLogoChange} className="mt-2 sr-only" />
                      <Button asChild variant="outline" size="sm" className="mt-2">
                        <label htmlFor="school-logo-upload"><Upload className="mr-2 h-4 w-4"/> Upload Logo</label>
                      </Button>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Student Details</CardTitle>
              <CardDescription>Enter the student's personal information and attendance.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                   <FormField control={form.control} name="studentName" render={({ field }) => (<FormItem><FormLabel>Student Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                   <FormField control={form.control} name="parentName" render={({ field }) => (<FormItem><FormLabel>Parent Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                   <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="className" render={({ field }) => (<FormItem><FormLabel>Class</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                      <FormField control={form.control} name="rollNumber" render={({ field }) => (<FormItem><FormLabel>Roll Number</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                   </div>
                    <div className="grid grid-cols-2 gap-4">
                        <FormField control={form.control} name="rank" render={({ field }) => (<FormItem><FormLabel>Rank</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="dateOfBirth" render={({ field }) => (<FormItem><FormLabel>Date of Birth</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    </div>
                </div>
                <FormField
                  control={form.control}
                  name="studentPhoto"
                  render={({ field }) => (
                     <FormItem className="flex flex-col items-center justify-center">
                      <FormLabel>Passport-Size Photo</FormLabel>
                      <FormControl>
                          <Avatar className="h-32 w-32">
                              <AvatarImage src={studentPhotoPreview} alt="Student Photo" />
                              <AvatarFallback><User className="h-16 w-16"/></AvatarFallback>
                          </Avatar>
                      </FormControl>
                      <Input id="picture" type="file" accept="image/*" onChange={handleStudentPhotoChange} className="mt-2 sr-only" />
                      <Button asChild variant="outline" size="sm" className="mt-2">
                          <label htmlFor="picture"><Upload className="mr-2 h-4 w-4"/> Upload Photo</label>
                      </Button>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Separator />
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium mb-2">Attendance</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="totalWorkingDays" render={({ field }) => (<FormItem><FormLabel>Total Days</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(e.target.valueAsNumber || 0)} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="presentDays" render={({ field }) => (<FormItem><FormLabel>Present Days</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(e.target.valueAsNumber || 0)}/></FormControl><FormMessage /></FormItem>)} />
                  </div>
                  {attendancePercentage > 0 && 
                    <div className="mt-2 text-sm text-muted-foreground">
                      Attendance: {attendancePercentage.toFixed(2)}%
                    </div>
                  }
                </div>
                 <FormField
                  control={form.control}
                  name="examType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Examination Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select examination type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Half-Yearly">Half-Yearly</SelectItem>
                          <SelectItem value="Annual">Annual</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
             <CardHeader>
              <CardTitle>Subject Marks</CardTitle>
              <CardDescription>Add subjects and enter marks obtained. All fields are optional except Subject Name and Max Marks.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <FormField control={form.control} name={`subjects.${index}.subjectName`} render={({ field }) => (<FormItem className="col-span-2 md:col-span-1"><FormLabel>Subject</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name={`subjects.${index}.writtenMarks`} render={({ field }) => (<FormItem><FormLabel>Written</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? ''} onChange={e => field.onChange(e.target.valueAsNumber || undefined)} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name={`subjects.${index}.assignmentMarks`} render={({ field }) => (<FormItem><FormLabel>Assignment</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? ''} onChange={e => field.onChange(e.target.valueAsNumber || undefined)} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name={`subjects.${index}.practicalMarks`} render={({ field }) => (<FormItem><FormLabel>Practical</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? ''} onChange={e => field.onChange(e.target.valueAsNumber || undefined)} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name={`subjects.${index}.maxMarks`} render={({ field }) => (<FormItem><FormLabel>Max Marks</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(e.target.valueAsNumber || 0)} /></FormControl><FormMessage /></FormItem>)} />
                  </div>
                  <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive hover:bg-destructive/10" onClick={() => remove(index)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              {form.formState.errors.subjects?.root && <FormMessage>{form.formState.errors.subjects.root.message}</FormMessage>}
              <Button type="button" variant="outline" onClick={() => append({ ...initialSubject, id: crypto.randomUUID() })}><PlusCircle className="mr-2 h-4 w-4" /> Add Subject</Button>
            </CardContent>
            <CardFooter className="flex flex-col items-start bg-muted/50 p-4 rounded-b-lg">
                <h3 className="font-semibold">Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mt-2">
                    <p><strong>Grand Total:</strong> {grandTotal} / {totalMaxMarks}</p>
                    <p><strong>Percentage:</strong> {overallPercentage.toFixed(2)}%</p>
                    <p><strong>Overall Grade:</strong> {overallGrade}</p>
                </div>
            </CardFooter>
          </Card>

           <Card>
            <CardHeader>
              <CardTitle>Teacher's Remarks</CardTitle>
              <CardDescription>Provide feedback on the student's performance.</CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="remarks"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea placeholder="e.g., Excellent progress this year, keep it up!" {...field} rows={4} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
               <Button type="button" variant="outline" onClick={handleGenerateRemarks} disabled={isGeneratingRemarks}>
                {isGeneratingRemarks ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4 text-yellow-400" />}
                Generate with AI
              </Button>
            </CardFooter>
          </Card>

          <div className="flex justify-end">
             <Button type="submit" size="lg">Generate Result</Button>
          </div>
        </form>
      </Form>
      {reportData && <ReportCardPreview isOpen={isPreviewOpen} onOpenChange={setIsPreviewOpen} data={reportData} />}
    </>
  );
}

    