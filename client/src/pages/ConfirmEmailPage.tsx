import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { queryClient } from "@/lib/queryClient";
// Import the AuthUser interface from our auth hook
import { AuthUser } from "@/hooks/use-auth";

enum ConfirmationStatus {
  LOADING = 'loading',
  SUCCESS = 'success',
  ERROR = 'error'
}

const ConfirmEmailPage = () => {
  const [location, navigate] = useLocation();
  const [status, setStatus] = useState<ConfirmationStatus>(ConfirmationStatus.LOADING);
  const [message, setMessage] = useState<string>('Verifying your email...');
  const { toast } = useToast();
  const { user } = useAuth();
  
  useEffect(() => {
    // Check if the user was redirected after successful confirmation
    const urlParams = new URLSearchParams(window.location.search);
    const confirmed = urlParams.get('confirmed') === 'true';
    
    if (confirmed) {
      setStatus(ConfirmationStatus.SUCCESS);
      setMessage('Your email has been verified successfully!');
      
      // Auto-redirect to home or login after a short delay
      setTimeout(() => {
        toast({
          title: 'Email Verified!',
          description: 'You can now log in to your PsyArcana account.',
          variant: 'default',
        });
        // Redirect to auth page for login
        navigate('/auth');
      }, 2000);
      return;
    }
    
    // If user is already logged in and their email is verified, redirect to home
    if (user && (user.isConfirmed || (user as AuthUser).emailVerified)) {
      navigate('/');
      return;
    }

    // If there's a token in the URL, this is a direct access to the confirmation page
    // instead of being redirected from the confirmation endpoint
    const token = urlParams.get('token');
    if (token) {
      // Just show a message that the confirmation process is happening
      setStatus(ConfirmationStatus.LOADING);
      setMessage('Processing your email verification...');
      
      // The server should handle the token and redirect back to this page with ?confirmed=true
      // If we're still here after a few seconds, show an error
      setTimeout(() => {
        if (status === ConfirmationStatus.LOADING) {
          setStatus(ConfirmationStatus.ERROR);
          setMessage('Verification process is taking longer than expected. Please try logging in or contact support if you continue to have issues.');
        }
      }, 5000);
    } else if (!confirmed) {
      // No token and not confirmed - invalid access to this page
      setStatus(ConfirmationStatus.ERROR);
      setMessage('Invalid access to verification page. If you received a verification email, please click the link in the email.');
    }
  }, [navigate, toast, user, status]);
  
  const renderContent = () => {
    switch (status) {
      case ConfirmationStatus.LOADING:
        return (
          <div className="flex flex-col items-center justify-center py-8">
            <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
            <p className="text-center text-muted-foreground">{message}</p>
          </div>
        );
      case ConfirmationStatus.SUCCESS:
        return (
          <div className="space-y-4">
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <AlertTitle className="text-green-800 ml-2">Success!</AlertTitle>
              <AlertDescription className="text-green-700 ml-2">{message}</AlertDescription>
            </Alert>
            <div className="flex flex-col items-center justify-center py-2">
              <p className="text-center text-muted-foreground mb-4">You're being redirected to sign in...</p>
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
          </div>
        );
      case ConfirmationStatus.ERROR:
        return (
          <div className="space-y-4">
            <Alert variant="destructive">
              <XCircle className="h-5 w-5" />
              <AlertTitle className="ml-2">Verification Failed</AlertTitle>
              <AlertDescription className="ml-2">{message}</AlertDescription>
            </Alert>
            <div className="flex flex-col space-y-2 sm:flex-row sm:space-x-2 sm:space-y-0 justify-center mt-4">
              <Button onClick={() => navigate('/auth')}>Try Signing In</Button>
              <Button variant="outline" onClick={() => navigate('/')}>Go to Homepage</Button>
            </div>
          </div>
        );
    }
  };
  
  return (
    <div className="container max-w-md mx-auto px-4 py-8">
      <Card className="w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <img src="/logos/PsyArcana_LOGO_Hori.png" alt="PsyArcana Logo" className="h-24 mx-auto" />
          </div>
          <CardTitle className="text-2xl font-bold">Email Verification</CardTitle>
          <CardDescription>
            Confirming your email address for your PsyArcana account
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderContent()}
        </CardContent>
        <CardFooter className="flex justify-center text-sm text-muted-foreground">
          <p>Having trouble? Contact our <a href="mailto:support@psyarcana.com" className="text-primary hover:underline">support team</a></p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default ConfirmEmailPage;
