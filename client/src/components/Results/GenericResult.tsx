import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useTranslation } from 'react-i18next';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { InfoIcon, BarChart2 } from 'lucide-react';

// Generic result component for tests that don't have a specific result component
interface GenericResultProps {
  data: {
    testId: number;
    testTitle: string;
    overallScore?: number;
    resultBand?: string;
    resultText?: string;
    traitBreakdown?: Record<string, any>;
  };
}

export default function GenericResult({ data }: GenericResultProps) {
  const { t } = useTranslation();
  
  // Parse trait breakdown if it's a string
  let traitBreakdown = {};
  try {
    traitBreakdown = typeof data.traitBreakdown === 'string'
      ? JSON.parse(data.traitBreakdown)
      : data.traitBreakdown || {};
  } catch (error) {
    console.error('Error parsing trait breakdown:', error);
  }
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{data.testTitle || t('Test Results')}</CardTitle>
          {data.resultBand && (
            <CardDescription className="text-lg">
              {t('Result')}: {data.resultBand}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          {data.overallScore !== undefined && (
            <div className="flex justify-between items-center mb-2">
              <span className="text-lg font-medium">{t('Overall Score')}</span>
              <span className="bg-primary/10 text-primary font-medium px-3 py-1 rounded-lg">
                {data.overallScore}/100
              </span>
            </div>
          )}
          
          {data.overallScore !== undefined && (
            <Progress 
              value={data.overallScore} 
              className="h-2.5 mb-6"
            />
          )}
          
          {data.resultText && (
            <div className="bg-muted/30 p-4 rounded-lg mb-6">
              <h4 className="font-medium mb-2">{t('Interpretation')}</h4>
              <p className="text-sm">{data.resultText}</p>
            </div>
          )}
          
          {Object.keys(traitBreakdown).length > 0 && (
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                <BarChart2 className="h-5 w-5 mr-2" />
                {t('Detailed Results')}
              </h3>
              
              <div className="space-y-4">
                {Object.entries(traitBreakdown).map(([trait, info]) => {
                  // Handle different possible formats of trait data
                  const score = typeof info === 'object' && info !== null
                    ? (info.score !== undefined ? info.score : info.value)
                    : info;
                  
                  const interpretation = typeof info === 'object' && info !== null
                    ? info.interpretation || ''
                    : '';
                  
                  // Skip if we can't extract a score
                  if (score === undefined) return null;
                  
                  // Normalize score to percentage if needed
                  const normalizedScore = typeof score === 'number' && score <= 1
                    ? score * 100
                    : score;
                  
                  return (
                    <div key={trait} className="bg-muted/20 p-3 rounded-lg">
                      <div className="flex justify-between items-center mb-1">
                        <p className="font-medium">{trait}</p>
                        <p className="text-sm">
                          {typeof normalizedScore === 'number' 
                            ? `${Math.round(normalizedScore)}/100`
                            : normalizedScore}
                        </p>
                      </div>
                      <Progress 
                        value={typeof normalizedScore === 'number' ? normalizedScore : 0} 
                        className="h-2 mb-2"
                      />
                      {interpretation && (
                        <p className="text-sm text-muted-foreground mt-1">{interpretation}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          
          <Alert>
            <InfoIcon className="h-4 w-4" />
            <AlertTitle>{t('Disclaimer')}</AlertTitle>
            <AlertDescription>
              {t('This assessment is for educational purposes only and not a clinical diagnostic tool. Results should be considered as one perspective and not a definitive evaluation.')}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}