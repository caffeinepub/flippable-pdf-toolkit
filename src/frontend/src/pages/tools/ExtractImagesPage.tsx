import { useState } from 'react';
import { FileText, Loader2, AlertCircle } from 'lucide-react';
import ToolLayout from '../../components/ToolLayout';
import FileDropzone from '../../components/FileDropzone';
import UpgradePromptDialog from '../../components/UpgradePromptDialog';
import { Button } from '../../components/ui/button';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { useUsage } from '../../hooks/useUsage';
import { extractImagesFromPdf } from '../../lib/pdf/extractImagesFromPdf';
import { toast } from 'sonner';

export default function ExtractImagesPage() {
  const [file, setFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [images, setImages] = useState<{ blob: Blob; url: string }[]>([]);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const { canUse, consumeUsage } = useUsage();

  const handleFilesSelected = (files: File[]) => {
    setFile(files[0]);
    setImages([]);
  };

  const handleExtract = async () => {
    if (!file) return;

    const allowed = await canUse();
    if (!allowed) {
      setShowUpgrade(true);
      return;
    }

    setExtracting(true);
    try {
      const extractedImages = await extractImagesFromPdf(file);
      setImages(extractedImages);
      await consumeUsage();
      if (extractedImages.length === 0) {
        toast.info('No images found in this PDF.');
      } else {
        toast.success(`Extracted ${extractedImages.length} image${extractedImages.length > 1 ? 's' : ''}!`);
      }
    } catch (error) {
      console.error('Extraction error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to extract images. Please try again.');
    } finally {
      setExtracting(false);
    }
  };

  return (
    <ToolLayout
      title="Extract Images"
      description="Pull all images from your PDF files. Download them individually or as a ZIP archive."
    >
      <div className="space-y-6">
        <Alert className="border-yellow-500/20 bg-yellow-500/5">
          <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
          <AlertDescription className="text-sm">
            Note: Image extraction requires additional libraries (pdfjs-dist). This feature is currently unavailable.
          </AlertDescription>
        </Alert>

        {!file && <FileDropzone onFilesSelected={handleFilesSelected} />}

        {file && images.length === 0 && (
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
              <Button onClick={handleExtract} disabled={extracting} className="flex-1 gap-2">
                {extracting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Extracting...
                  </>
                ) : (
                  'Extract Images'
                )}
              </Button>
              <Button variant="outline" onClick={() => setFile(null)} disabled={extracting}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {file && !extracting && images.length === 0 && (
          <Alert>
            <AlertDescription>
              Image extraction is currently unavailable. Please install pdfjs-dist library to enable this feature.
            </AlertDescription>
          </Alert>
        )}
      </div>

      <UpgradePromptDialog open={showUpgrade} onOpenChange={setShowUpgrade} />
    </ToolLayout>
  );
}
