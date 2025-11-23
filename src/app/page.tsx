import { ReportForm } from '@/components/report-form';
import { BookMarked } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center space-x-4 sm:justify-between sm:space-x-0">
          <div className="flex gap-2 items-center">
            <BookMarked className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold font-headline text-primary">ResultZest</span>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="container py-8 md:py-12">
          <div className="mx-auto max-w-5xl">
            <div className="text-center mb-10">
              <h1 className="text-4xl md:text-5xl font-headline font-bold tracking-tight text-primary">
                S.B PUBLIC SCHOOL
              </h1>
              <p className="text-lg text-muted-foreground mt-2 font-body">
                Bhawanipur, Jairampur - Report Card Generator
              </p>
            </div>
            <ReportForm />
          </div>
        </div>
      </main>
      <footer className="py-6 md:px-8 md:py-0 border-t bg-background">
        <div className="container flex flex-col items-center justify-center gap-4 h-24">
          <p className="text-center text-sm leading-loose text-muted-foreground">
            Created for S.B PUBLIC SCHOOL with modern tools and a touch of AI.
          </p>
        </div>
      </footer>
    </div>
  );
}
