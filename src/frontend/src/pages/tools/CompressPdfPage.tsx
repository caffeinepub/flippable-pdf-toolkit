import { useState } from 'react';
import { FileText, Loader2, AlertCircle } from 'lucide-react';
import ToolLayout from '../../components/ToolLayout';
import FileDropzone from '../../components/FileDropzone';
import ResultDownload from '../../components/ResultDownload';
import UpgradePromptDialog from '../../components/UpgradePromptDialog';
import { Button } from '../../components/ui/button';
import { Label } from '../../components/ui/label';
import { RadioGroup, RadioGroupItem } from '../../components/ui/radio-group';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { useUsage } from '../../hooks/useUsage';
import { compressPdf } from '../../lib/pdf/compressPdf';
import { toast } from 'sonner';

type CompressionLevel = 'low' | 'medium' | 'high';

export default function CompressPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [level, setLevel] = useState<CompressionLevel>('medium');
  const [compressing, setCompressing] = useState(false);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const { canUse, consumeUsage } = useUsage();

  const handleFilesSelected = (files: File[]) => {
    setFile(files[0]);
    setResultBlob(null);
  };

  const handleCompress = async () => {
    if (!file) return;

    const allowed = await canUse();
    if (!allowed) {
      setShowUpgrade(true);
      return;
    }

    setCompressing(true);
    try {
      const compressedBlob = await compressPdf(file, level);
      setResultBlob(compressedBlob);
      await consumeUsage();
      toast.success('PDF compressed successfully!');
    } catch (error) {
      console.error('Compression error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to compress PDF. Please try again.');
    } finally {
      setCompressing(false);
    }
  };

  const handleDownload = () => {
    if (!resultBlob || !file) return;
    const url = URL.createObjectURL(resultBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name.replace('.pdf', '_compressed.pdf');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      title="Compress PDF"
      description="Reduce your PDF file size while maintaining quality. Choose your preferred compression level."
    >
      <div className="space-y-6">
        <Alert className="border-yellow-500/20 bg-yellow-500/5">
          <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
          <AlertDescription className="text-sm">
            Note: Full PDF compression requires additional libraries. Current version provides basic optimization.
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

            <div className="rounded-lg border border-border bg-card p-4">
              <Label className="mb-3 block text-base font-medium">Compression Level</Label>
              <RadioGroup value={level} onValueChange={(v) => setLevel(v as CompressionLevel)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="low" id="low" />
                  <Label htmlFor="low" className="cursor-pointer font-normal">
                    Low - Minimal compression, best quality
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="medium" id="medium" />
                  <Label htmlFor="medium" className="cursor-pointer font-normal">
                    Medium - Balanced compression and quality
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="high" id="high" />
                  <Label htmlFor="high" className="cursor-pointer font-normal">
                    High - Maximum compression, smaller file
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="flex gap-3">
              <Button onClick={handleCompress} disabled={compressing} className="flex-1 gap-2">
                {compressing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Compressing...
                  </>
                ) : (
                  'Compress PDF'
                )}
              </Button>
              <Button variant="outline" onClick={() => setFile(null)} disabled={compressing}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {resultBlob && file && (
          <ResultDownload
            fileName={file.name.replace('.pdf', '_compressed.pdf')}
            originalSize={`${(file.size / 1024).toFixed(1)} KB`}
            fileSize={`${(resultBlob.size / 1024).toFixed(1)} KB`}
            onDownload={handleDownload}
          />
        )}
      </div>

      <UpgradePromptDialog open={showUpgrade} onOpenChange={setShowUpgrade} />
    </ToolLayout>
  );
}
