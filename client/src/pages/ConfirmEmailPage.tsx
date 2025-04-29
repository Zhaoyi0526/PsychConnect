import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { queryClient } from "@/lib/queryClient";
// Import the User type from schema
import { User } from "@shared/schema";

// Use a custom interface that extends the User type
interface AuthUser extends User {
  emailVerified?: boolean;
}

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
    // If user is already logged in and their email is verified, redirect to home
    if (user && (user.isConfirmed || (user as AuthUser).emailVerified)) {
      navigate('/');
      return;
    }

    const verifyEmail = async () => {
      try {
        // Get token from URL
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get('token');
        
        if (!token) {
          setStatus(ConfirmationStatus.ERROR);
          setMessage('Invalid verification link. Token is missing.');
          return;
        }
        
        // Call the API to verify the email
        const response = await fetch(`/api/confirm?token=${token}`);
        const data = await response.json();
        
        if (response.ok) {
          setStatus(ConfirmationStatus.SUCCESS);
          setMessage(data.message || 'Your email has been verified successfully!');
          
          // If the server sent user data, update the auth state by invalidating the user query
          if (data.user) {
            queryClient.invalidateQueries({ queryKey: ["/api/user"] });

            // Auto-redirect to home after a short delay
            setTimeout(() => {
              toast({
                title: 'Welcome to PsyArcana!',
                description: 'You have been automatically logged in.',
                variant: 'default',
              });
              navigate('/');
            }, 2000);
          }
        } else {
          setStatus(ConfirmationStatus.ERROR);
          setMessage(data.message || 'Failed to verify your email. The link may be expired.');
        }
      } catch (error) {
        console.error('Email verification error:', error);
        setStatus(ConfirmationStatus.ERROR);
        setMessage('An unexpected error occurred while verifying your email.');
      }
    };
    
    verifyEmail();
  }, [navigate, toast, user]);
  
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
              <p className="text-center text-muted-foreground mb-4">You're being redirected to the homepage...</p>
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
