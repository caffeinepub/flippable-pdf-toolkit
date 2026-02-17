import { Heart } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const appIdentifier = encodeURIComponent(
    typeof window !== 'undefined' ? window.location.hostname : 'pdf-toolkit'
  );

  return (
    <footer className="border-t border-border/40 bg-muted/30 py-8">
      <div className="container">
        <div className="flex flex-col items-center justify-center gap-4 text-center text-sm text-muted-foreground">
          <p className="flex items-center gap-1.5">
            Built with <Heart className="h-4 w-4 fill-lime-500 text-lime-500" /> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appIdentifier}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              caffeine.ai
            </a>
          </p>
          <p className="text-xs">© {currentYear} PDF Toolkit. All files processed locally in your browser.</p>
        </div>
      </div>
    </footer>
  );
}
