import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Mail, CheckCircle, Copy, RefreshCw, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth, AuthProvider } from "@/hooks/use-auth";
import { queryClient } from "@/lib/queryClient";

enum VerificationStatus {
  WAITING = 'waiting',
  CHECKING = 'checking',
  SUCCESS = 'success',
  ERROR = 'error'
}

interface EmailVerificationWaitingProps {
  email: string;
  username: string;
}

const EmailVerificationWaiting = ({ email, username }: EmailVerificationWaitingProps) => {
  const [location, navigate] = useLocation();
  const [status, setStatus] = useState<VerificationStatus>(VerificationStatus.WAITING);
  const [lastChecked, setLastChecked] = useState<Date>(new Date());
  const [checkCount, setCheckCount] = useState<number>(0);
  const { toast } = useToast();
  const { user } = useAuth();
  
  // Check verification status every 5 seconds
  useEffect(() => {
    let intervalId: number;
    
    // Don't poll if we're already verified
    if (status !== VerificationStatus.SUCCESS) {
      intervalId = window.setInterval(checkVerificationStatus, 5000);
    }
    
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [status]);
  
  // If user becomes verified through context, update our state
  useEffect(() => {
    if (user?.isConfirmed || user?.emailVerified) {
      setStatus(VerificationStatus.SUCCESS);
      
      // Auto-redirect after success
      setTimeout(() => {
        toast({
          title: 'Email Verified!',
          description: 'Your account has been verified successfully.',
          variant: 'default',
        });
        navigate('/');
      }, 2000);
    }
  }, [user, navigate, toast]);
  
  const checkVerificationStatus = async () => {
    // Only check if we're in WAITING state and not too frequent
    if (status === VerificationStatus.CHECKING) return;
    
    // Limit check frequency if user has checked many times
    const timeSinceLastCheck = new Date().getTime() - lastChecked.getTime();
    if (checkCount > 5 && timeSinceLastCheck < 10000) return; // After 5 checks, limit to once per 10 seconds
    
    try {
      setStatus(VerificationStatus.CHECKING);
      setLastChecked(new Date());
      setCheckCount(prev => prev + 1);
      
      // Invalidate the user query to force a fresh check
      await queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      
      // The user context will automatically update if verification is successful
      
      // Reset to waiting state if not yet verified
      setTimeout(() => {
        if (status !== VerificationStatus.SUCCESS) {
          setStatus(VerificationStatus.WAITING);
        }
      }, 2000);
      
    } catch (error) {
      console.error('Verification check error:', error);
      setStatus(VerificationStatus.WAITING); // Return to waiting state
    }
  };
  
  const copyEmailLink = () => {
    // Generate a placeholder verification link since we don't have the actual token
    // In a real app, you'd want to resend the verification email instead
    try {
      const dummyLink = `https://${window.location.host}/confirm-email?token=[verification-token]`;
      navigator.clipboard.writeText(dummyLink);
      toast({
        title: 'Link format copied!',
        description: 'A sample verification link has been copied to clipboard.',
      });
    } catch (e) {
      toast({
        title: 'Copy failed',
        description: 'Could not copy to clipboard. Please check permissions.',
        variant: 'destructive',
      });
    }
  };
  
  const resendVerificationEmail = async () => {
    try {
      toast({
        title: 'Resending verification email',
        description: 'Please wait...',
      });
      
      const response = await fetch('/api/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      
      if (response.ok) {
        toast({
          title: 'Email sent!',
          description: `A new verification email has been sent to ${email}`,
        });
      } else {
        const data = await response.json();
        throw new Error(data.message || 'Failed to resend verification email');
      }
    } catch (error) {
      console.error('Resend verification error:', error);
      toast({
        title: 'Failed to resend',
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        variant: 'destructive',
      });
    }
  };
  
  const renderContent = () => {
    switch (status) {
      case VerificationStatus.CHECKING:
        return (
          <div className="flex flex-col items-center justify-center py-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-center text-muted-foreground">Checking verification status...</p>
          </div>
        );
      case VerificationStatus.SUCCESS:
        return (
          <div className="space-y-4">
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <AlertTitle className="text-green-800 ml-2">Email Verified!</AlertTitle>
              <AlertDescription className="text-green-700 ml-2">Your email has been successfully verified.</AlertDescription>
            </Alert>
            <div className="flex flex-col items-center justify-center py-2">
              <p className="text-center text-muted-foreground mb-4">You're being redirected to the homepage...</p>
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
          </div>
        );
      case VerificationStatus.ERROR:
        return (
          <div className="space-y-4">
            <Alert variant="destructive">
              <AlertCircle className="h-5 w-5" />
              <AlertTitle className="ml-2">Verification Failed</AlertTitle>
              <AlertDescription className="ml-2">We couldn't verify your email at this time.</AlertDescription>
            </Alert>
            <div className="flex flex-col space-y-2 sm:flex-row sm:space-x-2 sm:space-y-0 justify-center mt-4">
              <Button variant="outline" onClick={() => setStatus(VerificationStatus.WAITING)}>Try Again</Button>
            </div>
          </div>
        );
      case VerificationStatus.WAITING:
      default:
        return (
          <div className="space-y-6">
            <Alert className="bg-blue-50 border-blue-100">
              <Mail className="h-5 w-5 text-blue-600" />
              <AlertTitle className="text-blue-800 ml-2">Verification Email Sent</AlertTitle>
              <AlertDescription className="text-blue-700 ml-2">
                We've sent a verification link to <strong>{email}</strong>. 
                Please check your inbox and click the link to activate your account.
              </AlertDescription>
            </Alert>
            
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
              <h3 className="font-medium text-slate-900 mb-2">What to do next:</h3>
              <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700">
                <li>Check your email inbox for a message from PsyArcana</li>
                <li>If you don't see it, check your spam/junk folder</li>
                <li>Click the verification link in the email</li>
                <li>You'll be automatically redirected back after verification</li>
              </ol>
            </div>
            
            <div className="flex flex-col space-y-2">
              <Button 
                variant="outline" 
                className="w-full flex items-center gap-2"
                onClick={checkVerificationStatus}
              >
                <RefreshCw className="h-4 w-4" />
                Check Verification Status
              </Button>
              
              <Button 
                variant="ghost" 
                className="w-full flex items-center gap-2"
                onClick={resendVerificationEmail}
              >
                <Mail className="h-4 w-4" />
                Resend Verification Email
              </Button>
              
              <Button 
                variant="ghost" 
                className="w-full flex items-center gap-2 text-muted-foreground"
                onClick={copyEmailLink}
              >
                <Copy className="h-4 w-4" />
                Copy Sample Verification Link
              </Button>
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
            Please verify your email to activate your PsyArcana account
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

// Create a wrapper component that includes the AuthProvider
const EmailVerificationWaitingWithAuth = (props: EmailVerificationWaitingProps) => {
  return (
    <AuthProvider>
      <EmailVerificationWaiting {...props} />
    </AuthProvider>
  );
};

export default EmailVerificationWaitingWithAuth;
