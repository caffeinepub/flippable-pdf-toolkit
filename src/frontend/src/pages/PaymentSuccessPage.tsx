import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Link, useSearch } from '@tanstack/react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Alert, AlertDescription } from '../components/ui/alert';
import { useActor } from '../hooks/useActor';
import { getUsageToken } from '../lib/usage/usageToken';

export default function PaymentSuccessPage() {
  const { actor } = useActor();
  const search = useSearch({ strict: false }) as { session_id?: string };
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const processPayment = async () => {
      if (!actor || !search.session_id) {
        setStatus('error');
        setMessage('Missing payment session information.');
        return;
      }

      try {
        const sessionStatus = await actor.getStripeSessionStatus(search.session_id);

        if (sessionStatus.__kind__ === 'completed') {
          const usageToken = getUsageToken();
          await actor.markPremium(usageToken);
          setStatus('success');
          setMessage('Your premium access has been activated!');
        } else if (sessionStatus.__kind__ === 'failed') {
          setStatus('error');
          setMessage(sessionStatus.failed.error || 'Payment verification failed.');
        }
      } catch (error) {
        console.error('Payment verification error:', error);
        setStatus('error');
        setMessage('Failed to verify payment. Please contact support.');
      }
    };

    processPayment();
  }, [actor, search.session_id]);

  return (
    <div className="container py-12">
      <div className="mx-auto max-w-2xl">
        {status === 'loading' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                Processing Payment
              </CardTitle>
              <CardDescription>Please wait while we verify your payment...</CardDescription>
            </CardHeader>
          </Card>
        )}

        {status === 'success' && (
          <Card className="border-lime-500/20 bg-lime-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-lime-600 dark:text-lime-400" />
                Payment Successful!
              </CardTitle>
              <CardDescription>{message}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-sm text-muted-foreground">
                You now have unlimited access to all PDF tools. Start processing your documents without limits!
              </p>
              <Link to="/">
                <Button className="w-full">Start Using Tools</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {status === 'error' && (
          <Card>
            <CardHeader>
              <CardTitle>Payment Issue</CardTitle>
              <CardDescription>{message}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertDescription>
                  If you believe this is an error, please contact support with your session ID.
                </AlertDescription>
              </Alert>
              <div className="flex gap-3">
                <Link to="/premium" className="flex-1">
                  <Button variant="outline" className="w-full">
                    Try Again
                  </Button>
                </Link>
                <Link to="/" className="flex-1">
                  <Button className="w-full">Go Home</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
