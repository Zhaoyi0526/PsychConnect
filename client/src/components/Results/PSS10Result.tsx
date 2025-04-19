import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import ScaleBar from './ScaleBar';

interface PSS10ResultProps {
  data: {
    testId: number;
    testTitle: string;
    overallScore: number;
    resultBand: string;
    resultText: string;
  };
}

export default function PSS10Result({ data }: PSS10ResultProps) {
  const { t } = useTranslation();
  
  // Ensure we have a valid score
  const score = typeof data.overallScore === 'number' ? data.overallScore : 0;
  
  // PSS-10 stress level labels
  const stressLabels = [
    t('Low'),
    t('Moderate'),
    t('High')
  ];
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('Perceived Stress Results')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <p className="text-lg font-medium mb-1">{t('Stress Level')}: <span className="font-semibold">{data.resultBand}</span></p>
              <p className="text-sm text-muted-foreground">{t('Based on your total score of')} {score} {t('out of')} 40</p>
            </div>
            <div className="bg-primary/10 text-primary font-medium px-4 py-2 rounded-lg">
              {t('Score')}: {score}/40
            </div>
          </div>
          
          <div className="py-2">
            <ScaleBar
              labels={stressLabels}
              value={score}
              max={40}
              showValue={false}
            />
          </div>
          
          <div className="bg-muted/30 p-4 rounded-lg">
            <h4 className="font-medium mb-2">{t('What This Means')}</h4>
            <p className="text-sm">{data.resultText}</p>
          </div>
          
          <div className="bg-blue-50 text-blue-800 p-4 rounded-lg space-y-2">
            <h4 className="font-medium">{t('Stress Management Tips')}</h4>
            <ul className="list-disc pl-5 text-sm space-y-1">
              <li>{t('Practice regular physical activity')}</li>
              <li>{t('Maintain social connections with supportive people')}</li>
              <li>{t('Try relaxation techniques like deep breathing or meditation')}</li>
              <li>{t('Ensure adequate sleep and nutrition')}</li>
              <li>{t('Set realistic goals and priorities')}</li>
            </ul>
          </div>
          
          <Alert>
            <InfoIcon className="h-4 w-4" />
            <AlertTitle>{t('About This Assessment')}</AlertTitle>
            <AlertDescription>
              {t('The Perceived Stress Scale (PSS-10) measures your perception of stress in your life over the past month. While helpful for self-awareness, it is not a clinical diagnosis tool.')}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}