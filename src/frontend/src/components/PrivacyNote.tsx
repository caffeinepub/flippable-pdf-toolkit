import { Shield } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

export default function PrivacyNote() {
  return (
    <Alert className="border-lime-500/20 bg-lime-500/5">
      <Shield className="h-4 w-4 text-lime-600 dark:text-lime-400" />
      <AlertDescription className="text-sm text-muted-foreground">
        Your files are processed entirely in your browser. Nothing is uploaded to our servers.
      </AlertDescription>
    </Alert>
  );
}
