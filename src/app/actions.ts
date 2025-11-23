
'use server';
import { generateStudentRemarks, type GenerateStudentRemarksInput } from '@/ai/flows/generate-student-remarks';

export async function getAiRemarks(input: GenerateStudentRemarksInput): Promise<{ remarks?: string; error?: string }> {
  try {
    const result = await generateStudentRemarks(input);
    return { remarks: result.remarks };
  } catch (e) {
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred';
    console.error('AI remarks generation failed:', errorMessage);
    return { error: `Failed to generate remarks. ${errorMessage}` };
  }
}
