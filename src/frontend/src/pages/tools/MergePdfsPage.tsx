import { useState } from 'react';
import { Loader2, Plus, AlertCircle } from 'lucide-react';
import ToolLayout from '../../components/ToolLayout';
import FileDropzone from '../../components/FileDropzone';
import FileListReorder from '../../components/FileListReorder';
import ResultDownload from '../../components/ResultDownload';
import UpgradePromptDialog from '../../components/UpgradePromptDialog';
import { Button } from '../../components/ui/button';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { useUsage } from '../../hooks/useUsage';
import { mergePdfs } from '../../lib/pdf/mergePdfs';
import { toast } from 'sonner';

export default function MergePdfsPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [merging, setMerging] = useState(false);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const { canUse, consumeUsage } = useUsage();

  const handleFilesSelected = (newFiles: File[]) => {
    setFiles((prev) => [...prev, ...newFiles]);
    setResultBlob(null);
  };

  const handleRemove = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMerge = async () => {
    if (files.length < 2) return;

    const allowed = await canUse();
    if (!allowed) {
      setShowUpgrade(true);
      return;
    }

    setMerging(true);
    try {
      const mergedBlob = await mergePdfs(files);
      setResultBlob(mergedBlob);
      await consumeUsage();
      toast.success('PDFs merged successfully!');
    } catch (error) {
      console.error('Merge error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to merge PDFs. Please try again.');
    } finally {
      setMerging(false);
    }
  };

  const handleDownload = () => {
    if (!resultBlob) return;
    const url = URL.createObjectURL(resultBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'merged.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAddMore = () => {
    const input = document.querySelector('input[type="file"]') as HTMLInputElement | null;
    if (input) {
      input.click();
    }
  };

  return (
    <ToolLayout
      title="Merge PDFs"
      description="Combine multiple PDF files into a single document. Reorder files before merging."
    >
      <div className="space-y-6">
        <Alert className="border-yellow-500/20 bg-yellow-500/5">
          <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
          <AlertDescription className="text-sm">
            Note: Full PDF merging requires additional libraries. Current version provides basic functionality.
          </AlertDescription>
        </Alert>

        {!resultBlob && (
          <>
            <FileDropzone onFilesSelected={handleFilesSelected} multiple />

            {files.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">Selected Files ({files.length})</h3>
                  <Button variant="outline" size="sm" onClick={() => setFiles([])} disabled={merging}>
                    Clear All
                  </Button>
                </div>

                <FileListReorder files={files} onReorder={setFiles} onRemove={handleRemove} />

                {files.length < 2 && (
                  <Alert>
                    <AlertDescription>Please select at least 2 PDF files to merge.</AlertDescription>
                  </Alert>
                )}

                <div className="flex gap-3">
                  <Button onClick={handleMerge} disabled={files.length < 2 || merging} className="flex-1 gap-2">
                    {merging ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Merging...
                      </>
                    ) : (
                      'Merge PDFs'
                    )}
                  </Button>
                  <Button variant="outline" onClick={handleAddMore}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}

        {resultBlob && (
          <ResultDownload
            fileName="merged.pdf"
            fileSize={`${(resultBlob.size / 1024).toFixed(1)} KB`}
            onDownload={handleDownload}
          />
        )}
      </div>

      <UpgradePromptDialog open={showUpgrade} onOpenChange={setShowUpgrade} />
    </ToolLayout>
  );
}
