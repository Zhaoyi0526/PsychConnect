import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import ScaleBar from './ScaleBar';

interface RosenbergResultProps {
  data: {
    testId: number;
    testTitle: string;
    overallScore: number;
    resultBand: string;
    resultText: string;
  };
}

export default function RosenbergResult({ data }: RosenbergResultProps) {
  const { t } = useTranslation();
  
  // Ensure we have a valid score
  const score = typeof data.overallScore === 'number' ? data.overallScore : 0;
  
  // Rosenberg Self-Esteem Scale labels
  const esteemLabels = [
    t('Low'),
    t('Below Average'),
    t('Average'),
    t('Above Average'),
    t('High')
  ];
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('Self-Esteem Assessment Results')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <p className="text-lg font-medium mb-1">{t('Self-Esteem Level')}: <span className="font-semibold">{data.resultBand}</span></p>
              <p className="text-sm text-muted-foreground">{t('Based on your total score of')} {score} {t('out of')} 30</p>
            </div>
            <div className="bg-primary/10 text-primary font-medium px-4 py-2 rounded-lg">
              {t('Score')}: {score}/30
            </div>
          </div>
          
          <div className="py-2">
            <ScaleBar
              labels={esteemLabels}
              value={score}
              max={30}
              showValue={false}
            />
          </div>
          
          <div className="bg-muted/30 p-4 rounded-lg">
            <h4 className="font-medium mb-2">{t('What This Means')}</h4>
            <p className="text-sm">{data.resultText}</p>
          </div>
          
          <div className="bg-blue-50 text-blue-800 p-4 rounded-lg space-y-2">
            <h4 className="font-medium">{t('Self-Esteem Building Strategies')}</h4>
            <ul className="list-disc pl-5 text-sm space-y-1">
              <li>{t('Recognize and challenge negative self-talk')}</li>
              <li>{t('Focus on your strengths and achievements')}</li>
              <li>{t('Practice self-compassion and kindness toward yourself')}</li>
              <li>{t('Set realistic goals and celebrate your accomplishments')}</li>
              <li>{t('Surround yourself with supportive people')}</li>
            </ul>
          </div>
          
          <Alert>
            <InfoIcon className="h-4 w-4" />
            <AlertTitle>{t('About This Assessment')}</AlertTitle>
            <AlertDescription>
              {t('The Rosenberg Self-Esteem Scale is a widely-used self-report measure of global self-worth. It measures both positive and negative feelings about yourself. This assessment is for educational purposes and not a clinical diagnostic tool.')}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}