import { useState } from 'react';
import { Sparkles, Check, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Alert, AlertDescription } from '../components/ui/alert';
import { useCreateCheckoutSession } from '../hooks/useCreateCheckoutSession';
import { useUsage } from '../hooks/useUsage';
import { useActor } from '../hooks/useActor';
import { toast } from 'sonner';

export default function PremiumPage() {
  const { actor } = useActor();
  const [isConfigured, setIsConfigured] = useState<boolean | null>(null);
  const { mutateAsync: createCheckout, isPending } = useCreateCheckoutSession();
  const { usage, isPremium } = useUsage();

  useState(() => {
    if (actor) {
      actor.isStripeConfigured().then(setIsConfigured);
    }
  });

  const handlePurchase = async () => {
    try {
      const session = await createCheckout();
      if (!session?.url) {
        throw new Error('Stripe session missing url');
      }
      window.location.href = session.url;
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to start checkout. Please try again.');
    }
  };

  return (
    <div className="container py-12">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-lime-500/10">
              <Sparkles className="h-8 w-8 text-lime-600 dark:text-lime-400" />
            </div>
          </div>
          <h1 className="mb-2 text-4xl font-bold tracking-tight">Upgrade to Premium</h1>
          <p className="text-lg text-muted-foreground">Unlimited PDF processing, no interruptions</p>
        </div>

        {isPremium && (
          <Alert className="mb-8 border-lime-500/20 bg-lime-500/5">
            <Check className="h-4 w-4 text-lime-600 dark:text-lime-400" />
            <AlertDescription>You already have Premium access! Enjoy unlimited PDF processing.</AlertDescription>
          </Alert>
        )}

        {!isPremium && usage && (
          <Alert className="mb-8">
            <AlertDescription>
              Free usage remaining: {Number(usage.remainingFreeUploads)} operations
            </AlertDescription>
          </Alert>
        )}

        <div className="mb-8 grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Free</CardTitle>
              <CardDescription>Limited usage for trying out</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-3xl font-bold">$0</div>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-lime-600 dark:text-lime-400" />
                  10 free operations
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-lime-600 dark:text-lime-400" />
                  All tools available
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-lime-600 dark:text-lime-400" />
                  Local processing
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-lime-500/50 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-lime-600 dark:text-lime-400" />
                Premium
              </CardTitle>
              <CardDescription>Unlimited access forever</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-3xl font-bold">$9.99</div>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-lime-600 dark:text-lime-400" />
                  Unlimited conversions
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-lime-600 dark:text-lime-400" />
                  Unlimited compressions
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-lime-600 dark:text-lime-400" />
                  Unlimited merges
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-lime-600 dark:text-lime-400" />
                  Unlimited extractions
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-lime-600 dark:text-lime-400" />
                  No ads or interruptions
                </li>
              </ul>
              {!isPremium && (
                <Button onClick={handlePurchase} disabled={isPending || isConfigured === false} className="w-full gap-2">
                  {isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Upgrade Now
                    </>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {isConfigured === false && (
          <Alert>
            <AlertDescription>
              Payment processing is not yet configured. Please contact support or try again later.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}
