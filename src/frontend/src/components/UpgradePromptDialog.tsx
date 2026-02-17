import { Sparkles } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';

interface UpgradePromptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function UpgradePromptDialog({ open, onOpenChange }: UpgradePromptDialogProps) {
  const navigate = useNavigate();

  const handleUpgrade = () => {
    onOpenChange(false);
    navigate({ to: '/premium' });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-lime-600 dark:text-lime-400" />
            Upgrade to Premium
          </DialogTitle>
          <DialogDescription>
            You've reached your free usage limit. Upgrade to Premium for unlimited PDF processing.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <h4 className="font-medium">Premium Benefits:</h4>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>✓ Unlimited PDF conversions</li>
              <li>✓ Unlimited compressions</li>
              <li>✓ Unlimited merges</li>
              <li>✓ Unlimited image extractions</li>
              <li>✓ No ads or interruptions</li>
            </ul>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Maybe Later
          </Button>
          <Button onClick={handleUpgrade} className="gap-2">
            <Sparkles className="h-4 w-4" />
            Upgrade Now
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
