import { Loader2 } from 'lucide-react';
import { useContext } from 'react';
import { LanguageContext } from '@/context/LanguageContext';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function LoadingSpinner({ 
  message, 
  size = 'md' 
}: LoadingSpinnerProps) {
  const { t } = useContext(LanguageContext);
  
  const sizeMap = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };
  
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <Loader2 className={`${sizeMap[size]} animate-spin text-primary`} />
      {message && <p className="mt-4 text-muted-foreground">{message}</p>}
      {!message && <p className="mt-4 text-muted-foreground">{t('Loading')}...</p>}
    </div>
  );
}