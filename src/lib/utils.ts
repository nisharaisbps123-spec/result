import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getGrade(percentage: number): string {
  if (isNaN(percentage)) return "-";
  if (percentage >= 91) return "A+";
  if (percentage >= 81) return "A";
  if (percentage >= 71) return "B+";
  if (percentage >= 61) return "B";
  if (percentage >= 51) return "C+";
  if (percentage >= 41) return "C";
  if (percentage >= 33) return "D";
  return "E";
}
