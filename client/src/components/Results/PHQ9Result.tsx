import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import ScaleBar from './ScaleBar';

interface PHQ9ResultProps {
  data: {
    testId: number;
    testTitle: string;
    overallScore: number;
    resultBand: string;
    resultText: string;
  };
}

export default function PHQ9Result({ data }: PHQ9ResultProps) {
  const { t } = useTranslation();
  
  // Ensure we have a valid score
  const score = typeof data.overallScore === 'number' ? data.overallScore : 0;
  
  // PHQ-9 severity labels
  const severityLabels = [
    t('Minimal'),
    t('Mild'),
    t('Moderate'),
    t('Mod-Severe'),
    t('Severe')
  ];
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('Depression Screening Results')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <p className="text-lg font-medium mb-1">{t('Severity')}: <span className="font-semibold">{data.resultBand}</span></p>
              <p className="text-sm text-muted-foreground">{t('Based on your total score of')} {score} {t('out of')} 27</p>
            </div>
            <div className="bg-primary/10 text-primary font-medium px-4 py-2 rounded-lg">
              {t('Score')}: {score}/27
            </div>
          </div>
          
          <div className="py-2">
            <ScaleBar
              labels={severityLabels}
              value={score}
              max={27}
              showValue={false}
            />
          </div>
          
          <div className="bg-muted/30 p-4 rounded-lg">
            <h4 className="font-medium mb-2">{t('What This Means')}</h4>
            <p className="text-sm">{data.resultText}</p>
          </div>
          
          <Alert variant="destructive" className="bg-destructive/10 text-destructive border-destructive">
            <InfoIcon className="h-4 w-4" />
            <AlertTitle>{t('Important Note')}</AlertTitle>
            <AlertDescription>
              {t('This screening is not a diagnosis. If you\'re experiencing distress or having thoughts of harming yourself, please contact a healthcare professional or mental health service immediately.')}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}