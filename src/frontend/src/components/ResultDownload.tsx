import { Download, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

interface ResultDownloadProps {
  fileName: string;
  fileSize?: string;
  onDownload: () => void;
  originalSize?: string;
}

export default function ResultDownload({ fileName, fileSize, onDownload, originalSize }: ResultDownloadProps) {
  return (
    <Card className="border-lime-500/20 bg-lime-500/5">
      <CardHeader>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-lime-600 dark:text-lime-400" />
          <CardTitle className="text-lg">Ready to Download</CardTitle>
        </div>
        <CardDescription>{fileName}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {(fileSize || originalSize) && (
          <div className="flex gap-4 text-sm text-muted-foreground">
            {originalSize && <span>Original: {originalSize}</span>}
            {fileSize && <span>New: {fileSize}</span>}
          </div>
        )}
        <Button onClick={onDownload} className="w-full gap-2">
          <Download className="h-4 w-4" />
          Download File
        </Button>
      </CardContent>
    </Card>
  );
}
