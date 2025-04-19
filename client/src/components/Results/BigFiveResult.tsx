import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useTranslation } from 'react-i18next';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';

interface BigFiveTraitBreakdown {
  [trait: string]: {
    score: number;
    band: string;
    interpretation: string;
  };
}

interface BigFiveResultProps {
  data: {
    testId: number;
    testTitle: string;
    resultText: string;
    traitBreakdown: BigFiveTraitBreakdown;
  };
}

export default function BigFiveResult({ data }: BigFiveResultProps) {
  const { t } = useTranslation();
  
  const traitLabels = {
    openness: t('Openness'),
    conscientiousness: t('Conscientiousness'),
    extraversion: t('Extraversion'),
    agreeableness: t('Agreeableness'),
    neuroticism: t('Neuroticism')
  };
  
  const traitDescriptions = {
    openness: t('Curiosity and preference for variety vs. consistency and routine'),
    conscientiousness: t('Organization and responsibility vs. spontaneity and flexibility'),
    extraversion: t('Sociability and expressiveness vs. reserve and reflection'),
    agreeableness: t('Cooperation and consideration vs. competition and skepticism'),
    neuroticism: t('Sensitivity to stress vs. emotional stability')
  };
  
  // Parse trait breakdown if it's a string
  let traitBreakdown: BigFiveTraitBreakdown = {};
  try {
    traitBreakdown = typeof data.traitBreakdown === 'string'
      ? JSON.parse(data.traitBreakdown)
      : data.traitBreakdown;
  } catch (error) {
    console.error('Error parsing trait breakdown:', error);
  }
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('Personality Summary')}</CardTitle>
        </CardHeader>
        <CardContent>
          <p>{data.resultText}</p>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(traitBreakdown).map(([trait, info]) => (
          <Card key={trait} className="overflow-hidden">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center justify-between">
                {traitLabels[trait] || trait}
                <span className="text-sm font-normal bg-primary/10 text-primary px-2 py-1 rounded-full">
                  {info.band}
                </span>
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {traitDescriptions[trait] || ''}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>{t('Low')}</span>
                  <span>{t('High')}</span>
                </div>
                <Progress 
                  value={info.score * 20} 
                  className="h-2.5"
                />
              </div>
              <p className="text-sm">{info.interpretation}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <Alert>
        <InfoIcon className="h-4 w-4" />
        <AlertTitle>{t('Disclaimer')}</AlertTitle>
        <AlertDescription>
          {t('This assessment provides insights into your personality tendencies based on the five-factor model. Results are for personal reflection only and not for clinical diagnosis.')}
        </AlertDescription>
      </Alert>
    </div>
  );
}