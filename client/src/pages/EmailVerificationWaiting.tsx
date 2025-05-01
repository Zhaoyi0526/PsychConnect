import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Mail } from "lucide-react";

interface EmailVerificationWaitingProps {
  email: string;
  username: string;
}

/**
 * Simple email verification waiting page that doesn't depend on authentication context
 */
const EmailVerificationWaiting = ({ email, username }: EmailVerificationWaitingProps) => {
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
          </div>
        </CardContent>
        <CardFooter className="flex justify-center text-sm text-muted-foreground">
          <p>Having trouble? Contact our <a href="mailto:support@psyarcana.com" className="text-primary hover:underline">support team</a></p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default EmailVerificationWaiting;
