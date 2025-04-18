import { useContext } from 'react';
import { Link } from 'wouter';
import { InboxIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LanguageContext } from '@/context/LanguageContext';

interface NoDataMessageProps {
  message?: string;
  actionLink?: string;
  actionText?: string;
  icon?: React.ReactNode;
}

export default function NoDataMessage({
  message,
  actionLink,
  actionText,
  icon
}: NoDataMessageProps) {
  const { t } = useContext(LanguageContext);
  
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 border border-dashed rounded-lg bg-muted/30">
      {icon || <InboxIcon className="h-12 w-12 text-muted-foreground mb-3" />}
      <h3 className="text-lg font-medium mb-2">
        {message || t('No data available')}
      </h3>
      {actionLink && actionText && (
        <Button variant="outline" className="mt-4" asChild>
          <Link to={actionLink}>{actionText}</Link>
        </Button>
      )}
    </div>
  );
}