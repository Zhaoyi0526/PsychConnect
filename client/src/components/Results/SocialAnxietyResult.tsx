import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import ScaleBar from './ScaleBar';

interface SocialAnxietyResultProps {
  data: {
    testId: number;
    testTitle: string;
    overallScore: number;
    resultBand: string;
    resultText: string;
  };
}

export default function SocialAnxietyResult({ data }: SocialAnxietyResultProps) {
  const { t } = useTranslation();
  
  // Ensure we have a valid score
  const score = typeof data.overallScore === 'number' ? data.overallScore : 0;
  
  // Social Anxiety severity labels
  const severityLabels = [
    t('None'),
    t('Mild'),
    t('Moderate'),
    t('Marked'),
    t('Severe')
  ];
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('Social Anxiety Assessment Results')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <p className="text-lg font-medium mb-1">{t('Anxiety Level')}: <span className="font-semibold">{data.resultBand}</span></p>
              <p className="text-sm text-muted-foreground">{t('Based on your total score of')} {score} {t('out of')} 68</p>
            </div>
            <div className="bg-primary/10 text-primary font-medium px-4 py-2 rounded-lg">
              {t('Score')}: {score}/68
            </div>
          </div>
          
          <div className="py-2">
            <ScaleBar
              labels={severityLabels}
              value={score}
              max={68}
              showValue={false}
            />
          </div>
          
          <div className="bg-muted/30 p-4 rounded-lg">
            <h4 className="font-medium mb-2">{t('What This Means')}</h4>
            <p className="text-sm">{data.resultText}</p>
          </div>
          
          <div className="bg-blue-50 text-blue-800 p-4 rounded-lg space-y-2">
            <h4 className="font-medium">{t('Coping Strategies')}</h4>
            <ul className="list-disc pl-5 text-sm space-y-1">
              <li>{t('Practice gradual exposure to social situations')}</li>
              <li>{t('Learn and use relaxation techniques before social events')}</li>
              <li>{t('Challenge negative thoughts about social interactions')}</li>
              <li>{t('Focus on others rather than on yourself in social settings')}</li>
              <li>{t('Consider cognitive-behavioral therapy if anxiety is interfering with daily life')}</li>
            </ul>
          </div>
          
          <Alert variant="destructive" className="bg-destructive/10 text-destructive border-destructive">
            <InfoIcon className="h-4 w-4" />
            <AlertTitle>{t('Important Note')}</AlertTitle>
            <AlertDescription>
              {t('This screening is not a diagnosis. If social anxiety is significantly impacting your life, please consult with a mental health professional for proper evaluation and treatment options.')}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}