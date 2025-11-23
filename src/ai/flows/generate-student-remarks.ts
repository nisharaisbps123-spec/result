'use server';

/**
 * @fileOverview A flow for generating student remarks based on their performance.
 *
 * - generateStudentRemarks - A function that generates personalized remarks for a student.
 * - GenerateStudentRemarksInput - The input type for the generateStudentRemarks function.
 * - GenerateStudentRemarksOutput - The return type for the generateStudentRemarks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateStudentRemarksInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  className: z.string().describe('The class of the student.'),
  overallPercentage: z.number().describe('The overall percentage of the student.'),
});
export type GenerateStudentRemarksInput = z.infer<typeof GenerateStudentRemarksInputSchema>;

const GenerateStudentRemarksOutputSchema = z.object({
  remarks: z.string().describe('Personalized remarks for the student based on their performance.'),
});
export type GenerateStudentRemarksOutput = z.infer<typeof GenerateStudentRemarksOutputSchema>;

export async function generateStudentRemarks(input: GenerateStudentRemarksInput): Promise<GenerateStudentRemarksOutput> {
  return generateStudentRemarksFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateStudentRemarksPrompt',
  input: {schema: GenerateStudentRemarksInputSchema},
  output: {schema: GenerateStudentRemarksOutputSchema},
  prompt: `You are a helpful teacher providing feedback to students.

  Based on the student's overall percentage, generate personalized remarks for the student.
  Consider their name and class while generating the remarks.

  Student Name: {{{studentName}}}
  Class: {{{className}}}
  Overall Percentage: {{{overallPercentage}}}

  Remarks: `,
});

const generateStudentRemarksFlow = ai.defineFlow(
  {
    name: 'generateStudentRemarksFlow',
    inputSchema: GenerateStudentRemarksInputSchema,
    outputSchema: GenerateStudentRemarksOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
