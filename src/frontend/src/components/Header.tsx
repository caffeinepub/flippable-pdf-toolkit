import { Link } from '@tanstack/react-router';
import { FileText, Sparkles } from 'lucide-react';
import { Button } from './ui/button';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
          <img src="/assets/generated/pdf-toolkit-icon.dim_512x512.png" alt="PDF Toolkit" className="h-8 w-8" />
          <span className="text-xl font-bold tracking-tight">PDF Toolkit</span>
        </Link>
        <Link to="/premium">
          <Button variant="default" size="sm" className="gap-2">
            <Sparkles className="h-4 w-4" />
            Premium
          </Button>
        </Link>
      </div>
    </header>
  );
}
