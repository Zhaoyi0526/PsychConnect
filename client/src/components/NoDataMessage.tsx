import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'wouter';

interface NoDataMessageProps {
  message: string;
  actionLink?: string;
  actionText?: string;
}

export default function NoDataMessage({ 
  message, 
  actionLink, 
  actionText 
}: NoDataMessageProps) {
  return (
    <Card className="shadow-[0_3px_10px_rgba(0,0,0,0.03)] border-muted">
      <CardContent className="pt-6 flex flex-col items-center text-center">
        <div className="rounded-full bg-muted p-3 mb-4">
          <AlertCircle className="h-6 w-6 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground mb-6">{message}</p>
        {actionLink && actionText && (
          <Button asChild>
            <Link to={actionLink}>{actionText}</Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}