import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useTranslation } from 'react-i18next';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { InfoIcon, FlameIcon, BatteryIcon, TrophyIcon } from 'lucide-react';

interface BurnoutScaleBreakdown {
  [scale: string]: {
    score: number;
    band: string;
    interpretation: string;
  };
}

interface BurnoutResultProps {
  data: {
    testId: number;
    testTitle: string;
    resultBand: string;
    resultText: string;
    traitBreakdown: BurnoutScaleBreakdown;
  };
}

export default function BurnoutResult({ data }: BurnoutResultProps) {
  const { t } = useTranslation();
  
  // Parse scale breakdown if it's a string
  let scaleBreakdown: BurnoutScaleBreakdown = {};
  try {
    scaleBreakdown = typeof data.traitBreakdown === 'string'
      ? JSON.parse(data.traitBreakdown)
      : data.traitBreakdown || {};
  } catch (error) {
    console.error('Error parsing scale breakdown:', error);
  }
  
  // Scale names, icons, and color classes
  const scaleInfo = {
    'exhaustion': {
      name: t('Emotional Exhaustion'),
      description: t('Feeling emotionally overextended and depleted of emotional resources'),
      icon: <FlameIcon className="h-5 w-5" />,
      highColor: 'bg-red-500',
      mediumColor: 'bg-amber-500',
      lowColor: 'bg-green-500'
    },
    'cynicism': {
      name: t('Cynicism / Depersonalization'),
      description: t('Negative or excessively detached response to various aspects of the job'),
      icon: <BatteryIcon className="h-5 w-5" />,
      highColor: 'bg-red-500',
      mediumColor: 'bg-amber-500',
      lowColor: 'bg-green-500'
    },
    'efficacy': {
      name: t('Professional Efficacy'),
      description: t('Feelings of competence and achievement in one\'s work'),
      icon: <TrophyIcon className="h-5 w-5" />,
      // For efficacy, high is good and low is bad (reversed from other scales)
      highColor: 'bg-green-500',
      mediumColor: 'bg-amber-500',
      lowColor: 'bg-red-500'
    }
  };
  
  // Get the appropriate color based on the scale and band
  const getColorClass = (scale, band) => {
    const scaleConfig = scaleInfo[scale];
    if (!scaleConfig) return 'bg-primary';
    
    // Special handling for efficacy which is reverse-scored
    if (scale === 'efficacy') {
      return band === 'high' ? scaleConfig.highColor : 
             band === 'medium' ? scaleConfig.mediumColor : 
             scaleConfig.lowColor;
    }
    
    // Normal scoring for other scales
    return band === 'high' ? scaleConfig.lowColor : 
           band === 'medium' ? scaleConfig.mediumColor : 
           scaleConfig.highColor;
  };
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('Burnout Assessment Results')}</CardTitle>
          <CardDescription className="text-base">
            {data.resultText}
          </CardDescription>
        </CardHeader>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {Object.entries(scaleBreakdown).map(([scale, info]) => {
          const scaleData = scaleInfo[scale] || {
            name: scale,
            description: '',
            icon: <InfoIcon className="h-5 w-5" />
          };
          
          // Normalize score to 0-100 for display
          const displayScore = Math.round(info.score * 100);
          
          // Get appropriate color class
          const colorClass = getColorClass(scale, info.band);
          
          return (
            <Card key={scale} className="overflow-hidden">
              <div className={`h-2 ${colorClass}`}></div>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <span className="mr-2">{scaleData.icon}</span>
                  {scaleData.name}
                </CardTitle>
                <CardDescription>
                  {scaleData.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    info.band === 'high' ? 'bg-red-100 text-red-800' : 
                    info.band === 'medium' ? 'bg-amber-100 text-amber-800' : 
                    'bg-green-100 text-green-800'
                  }`}>
                    {info.band === 'high' ? 
                      (scale === 'efficacy' ? t('High') : t('Low')) : 
                     info.band === 'medium' ? 
                      t('Moderate') : 
                      (scale === 'efficacy' ? t('Low') : t('High'))}
                  </span>
                  <span className="text-lg font-semibold">{displayScore}/100</span>
                </div>
                
                <Progress 
                  value={displayScore} 
                  className="h-2.5"
                  // Use different colors based on scale and value
                  style={{
                    '--progress-background': 'hsl(var(--muted))',
                    '--progress-foreground': `var(--${colorClass.replace('bg-', '')})`
                  } as React.CSSProperties}
                />
                
                <p className="text-sm mt-2">{info.interpretation}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
      
      <Alert className="bg-blue-50 border-blue-200 text-blue-800">
        <InfoIcon className="h-4 w-4" />
        <AlertTitle>{t('Self-Care Recommendation')}</AlertTitle>
        <AlertDescription>
          <p className="mb-2">{t('If your results indicate high burnout in any area, consider these steps:')}</p>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            <li>{t('Set clear boundaries between work and personal life')}</li>
            <li>{t('Practice regular self-care activities that you enjoy')}</li>
            <li>{t('Seek social support from friends, family, or colleagues')}</li>
            <li>{t('Consider speaking with a mental health professional')}</li>
            <li>{t('Review your workload and discuss adjustments if possible')}</li>
          </ul>
        </AlertDescription>
      </Alert>
      
      <Alert variant="destructive" className="bg-destructive/10 text-destructive border-destructive">
        <InfoIcon className="h-4 w-4" />
        <AlertTitle>{t('Important Note')}</AlertTitle>
        <AlertDescription>
          {t('This assessment is based on the Maslach Burnout Inventory concept but is not the official MBI. Results should be used for self-reflection only and not as a clinical diagnosis.')}
        </AlertDescription>
      </Alert>
    </div>
  );
}