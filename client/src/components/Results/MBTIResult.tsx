import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useTranslation } from 'react-i18next';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';

interface MBTITraitBreakdown {
  [dichotomy: string]: {
    score: number;
    band: string;
    interpretation: string;
  };
}

interface MBTIResultProps {
  data: {
    testId: number;
    testTitle: string;
    resultBand: string; // The four-letter type (e.g., "INTJ")
    resultText: string;
    traitBreakdown: MBTITraitBreakdown;
  };
}

export default function MBTIResult({ data }: MBTIResultProps) {
  const { t } = useTranslation();
  
  // Custom labels for each dichotomy
  const dichotomyLabels = {
    'EvsI': t('Extraversion vs. Introversion'),
    'SvsN': t('Sensing vs. Intuition'),
    'TvsF': t('Thinking vs. Feeling'),
    'JvsP': t('Judging vs. Perceiving')
  };
  
  // Parse trait breakdown if it's a string
  let traitBreakdown: MBTITraitBreakdown = {};
  try {
    traitBreakdown = typeof data.traitBreakdown === 'string'
      ? JSON.parse(data.traitBreakdown)
      : data.traitBreakdown || {};
  } catch (error) {
    console.error('Error parsing trait breakdown:', error);
  }
  
  // Extract just the MBTI type from resultBand if there's other text
  const mbtiType = data.resultBand.match(/[EISNTFJP]{4}/)?.[0] || data.resultBand;
  
  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center">
            <span className="text-2xl font-bold text-primary mr-3">{mbtiType}</span>
            <span className="text-xl">
              {t('Personality Type')}
            </span>
          </CardTitle>
          <CardDescription className="text-base">
            {data.resultText}
          </CardDescription>
        </CardHeader>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(traitBreakdown).map(([dichotomy, info]) => {
          // Extract the letters from the dichotomy (e.g., "EvsI" -> "E", "I")
          const [left, right] = dichotomy.split('vs');
          const preference = info.score > 0.5 ? right : left;
          const strengthPercent = Math.abs((info.score - 0.5) * 200); // Convert to 0-100% strength
          
          return (
            <Card key={dichotomy}>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">
                  {dichotomyLabels[dichotomy] || dichotomy}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 text-sm mb-1">
                  <div className={`text-left ${preference === left ? 'font-medium text-primary' : ''}`}>
                    {left}: {t(left === 'E' ? 'Extraversion' : left === 'S' ? 'Sensing' : left === 'T' ? 'Thinking' : 'Judging')}
                  </div>
                  <div className={`text-right ${preference === right ? 'font-medium text-primary' : ''}`}>
                    {right}: {t(right === 'I' ? 'Introversion' : right === 'N' ? 'Intuition' : right === 'F' ? 'Feeling' : 'Perceiving')}
                  </div>
                </div>
                
                <Progress 
                  value={info.score * 100} 
                  className="h-2.5"
                />
                
                <div className="bg-muted/30 p-3 rounded-md text-sm">
                  <p className="font-medium mb-1">
                    {t('You prefer')}: {preference === left ? t(left === 'E' ? 'Extraversion' : left === 'S' ? 'Sensing' : left === 'T' ? 'Thinking' : 'Judging') : t(right === 'I' ? 'Introversion' : right === 'N' ? 'Intuition' : right === 'F' ? 'Feeling' : 'Perceiving')}
                    <span className="text-muted-foreground ml-1">
                      ({Math.round(strengthPercent)}% {t('strength')})
                    </span>
                  </p>
                  <p>{info.interpretation}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      
      <Alert>
        <InfoIcon className="h-4 w-4" />
        <AlertTitle>{t('About MBTI Types')}</AlertTitle>
        <AlertDescription>
          {t('The Myers-Briggs Type Indicator (MBTI) identifies your preferred ways of interacting with the world. While useful for self-reflection, MBTI types should not be used for major life decisions or to stereotype yourself or others.')}
        </AlertDescription>
      </Alert>
    </div>
  );
}