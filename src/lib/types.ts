import { z } from "zod";

export const subjectSchema = z.object({
  id: z.string(),
  subjectName: z.string().min(1, "Subject name is required."),
  writtenMarks: z.coerce.number().min(0, "Marks must be positive.").optional().or(z.literal(undefined)),
  assignmentMarks: z.coerce.number().min(0, "Marks must be positive.").optional().or(z.literal(undefined)),
  practicalMarks: z.coerce.number().min(0, "Marks must be positive.").optional().or(z.literal(undefined)),
  maxMarks: z.coerce.number().min(1, "Max marks must be at least 1."),
});

export const reportCardSchema = z.object({
  schoolName: z.string().default("S.B PUBLIC SCHOOL"),
  schoolLocation: z.string().default("Bhawanipur, Jairampur"),
  schoolPhone: z.string().optional(),
  schoolLogo: z.any().optional(),
  studentName: z.string().min(1, "Student name is required."),
  parentName: z.string().min(1, "Parent name is required."),
  dateOfBirth: z.string().optional(),
  className: z.string().min(1, "Class is required."),
  rollNumber: z.string().min(1, "Roll number is required."),
  rank: z.string().optional(),
  examType: z.enum(["Half-Yearly", "Annual"]).default("Annual"),
  studentPhoto: z.any().optional(),
  totalWorkingDays: z.coerce.number().min(0, "Must be a positive number."),
  presentDays: z.coerce.number().min(0, "Must be a positive number."),
  subjects: z.array(subjectSchema).min(1, "At least one subject is required."),
  remarks: z.string().optional(),
});

export type ReportCardData = z.infer<typeof reportCardSchema>;
export type Subject = z.infer<typeof subjectSchema>;
