import { useState } from 'react';
import { FileText, Loader2, AlertCircle } from 'lucide-react';
import ToolLayout from '../../components/ToolLayout';
import FileDropzone from '../../components/FileDropzone';
import ResultDownload from '../../components/ResultDownload';
import UpgradePromptDialog from '../../components/UpgradePromptDialog';
import { Button } from '../../components/ui/button';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { useUsage } from '../../hooks/useUsage';
import { convertPdfToDocx } from '../../lib/pdf/convertPdfToDocx';
import { toast } from 'sonner';

export default function ConvertPdfToWordPage() {
  const [file, setFile] = useState<File | null>(null);
  const [converting, setConverting] = useState(false);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const { canUse, consumeUsage } = useUsage();

  const handleFilesSelected = (files: File[]) => {
    setFile(files[0]);
    setResultBlob(null);
  };

  const handleConvert = async () => {
    if (!file) return;

    const allowed = await canUse();
    if (!allowed) {
      setShowUpgrade(true);
      return;
    }

    setConverting(true);
    try {
      const docxBlob = await convertPdfToDocx(file);
      setResultBlob(docxBlob);
      await consumeUsage();
      toast.success('PDF converted successfully!');
    } catch (error) {
      console.error('Conversion error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to convert PDF. Please try again.');
    } finally {
      setConverting(false);
    }
  };

  const handleDownload = () => {
    if (!resultBlob || !file) return;
    const url = URL.createObjectURL(resultBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name.replace('.pdf', '.docx');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      title="Convert PDF to Word"
      description="Transform your PDF documents into editable Word files. Perfect for editing and reusing content."
    >
      <div className="space-y-6">
        <Alert className="border-yellow-500/20 bg-yellow-500/5">
          <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
          <AlertDescription className="text-sm">
            Note: Full PDF conversion requires additional libraries. Current version provides basic text extraction.
          </AlertDescription>
        </Alert>

        {!file && <FileDropzone onFilesSelected={handleFilesSelected} />}

        {file && !resultBlob && (
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-muted-foreground" />
                <div className="flex-1">
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Button onClick={handleConvert} disabled={converting} className="flex-1 gap-2">
                {converting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Converting...
                  </>
                ) : (
                  'Convert to Word'
                )}
              </Button>
              <Button variant="outline" onClick={() => setFile(null)} disabled={converting}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {resultBlob && file && (
          <ResultDownload
            fileName={file.name.replace('.pdf', '.docx')}
            fileSize={`${(resultBlob.size / 1024).toFixed(1)} KB`}
            onDownload={handleDownload}
          />
        )}
      </div>

      <UpgradePromptDialog open={showUpgrade} onOpenChange={setShowUpgrade} />
    </ToolLayout>
  );
}
