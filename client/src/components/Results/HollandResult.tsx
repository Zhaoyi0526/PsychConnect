import React, { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { InfoIcon, Briefcase } from 'lucide-react';
import { 
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList
} from 'recharts';

interface HollandTraitBreakdown {
  [traitType: string]: {
    score: number;
    band: string;
    interpretation: string;
  };
}

interface HollandResultProps {
  data: {
    testId: number;
    testTitle: string;
    resultBand: string;
    resultText: string;
    traitBreakdown: HollandTraitBreakdown;
    suggestedCareers: string[];
  };
}

export default function HollandResult({ data }: HollandResultProps) {
  const { t } = useTranslation();
  
  // RIASEC trait full names and descriptions
  const traitInfo = {
    'Realistic': {
      name: t('Realistic'),
      description: t('Practical, hands-on problem solver who likes working with tools, machines, or nature')
    },
    'Investigative': {
      name: t('Investigative'),
      description: t('Analytical, intellectual, scientific, and likes to research and solve complex problems')
    },
    'Artistic': {
      name: t('Artistic'),
      description: t('Creative, original, independent, and likes to work in unstructured situations')
    },
    'Social': {
      name: t('Social'),
      description: t('Caring, helpful, cooperative, and likes to work with people to help, teach, or counsel')
    },
    'Enterprising': {
      name: t('Enterprising'),
      description: t('Persuasive, energetic, ambitious, and likes to lead and influence others')
    },
    'Conventional': {
      name: t('Conventional'),
      description: t('Detail-oriented, organized, and likes to work with data, follow procedures, or carry out tasks')
    }
  };
  
  // Parse trait breakdown if it's a string
  let traitBreakdown: HollandTraitBreakdown = {};
  try {
    traitBreakdown = typeof data.traitBreakdown === 'string'
      ? JSON.parse(data.traitBreakdown)
      : data.traitBreakdown || {};
  } catch (error) {
    console.error('Error parsing trait breakdown:', error);
  }
  
  // Get suggested careers
  let suggestedCareers: string[] = [];
  try {
    suggestedCareers = typeof data.suggestedCareers === 'string'
      ? JSON.parse(data.suggestedCareers)
      : data.suggestedCareers || [];
  } catch (error) {
    console.error('Error parsing suggested careers:', error);
  }
  
  // Prepare chart data
  const chartData = useMemo(() => {
    return Object.entries(traitBreakdown).map(([type, info]) => ({
      name: type,
      fullName: traitInfo[type]?.name || type,
      value: Math.round(info.score * 100), // Scale to 0-100
      fill: info.band === 'high' ? 'var(--primary)' : 
            info.band === 'medium' ? 'var(--primary-light)' : 
            'var(--muted)'
    }));
  }, [traitBreakdown]);
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('Career Interest Profile')}</CardTitle>
          <CardDescription>
            {data.resultText}
          </CardDescription>
        </CardHeader>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Briefcase className="mr-2 h-5 w-5" />
              {t('Suggested Careers')}
            </CardTitle>
            <CardDescription>
              {t('Based on your top interests')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {suggestedCareers && suggestedCareers.length > 0 ? (
              <ul className="list-disc pl-5 space-y-1">
                {suggestedCareers.map((career, index) => (
                  <li key={index} className="text-base">{career}</li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground italic">
                {t('No specific careers suggested based on your results')}
              </p>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>{t('RIASEC Profile')}</CardTitle>
            <CardDescription>
              {t('Your interest levels across all six Holland types')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 5, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                  <XAxis type="number" domain={[0, 100]} />
                  <YAxis dataKey="fullName" type="category" width={100} />
                  <Tooltip 
                    formatter={(value) => [`${value}%`, t('Score')]}
                    labelFormatter={(label) => traitInfo[label]?.name || label}
                  />
                  <Bar 
                    dataKey="value"
                    barSize={30}
                    radius={[0, 4, 4, 0]}
                  >
                    <LabelList dataKey="value" position="right" formatter={(val) => `${val}%`} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>{t('Understanding Your Interests')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(traitBreakdown).map(([type, info]) => (
              <div key={type} className="bg-muted/20 p-3 rounded-lg">
                <h4 className="font-medium text-lg flex items-center">
                  {traitInfo[type]?.name || type}
                  <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                    info.band === 'high' ? 'bg-primary/20 text-primary' : 
                    info.band === 'medium' ? 'bg-amber-100 text-amber-800' : 
                    'bg-muted text-muted-foreground'
                  }`}>
                    {info.band === 'high' ? t('High') : 
                     info.band === 'medium' ? t('Medium') : 
                     t('Low')}
                  </span>
                </h4>
                <p className="text-sm mt-1">{traitInfo[type]?.description}</p>
                {info.interpretation && (
                  <p className="text-sm mt-2 text-muted-foreground">{info.interpretation}</p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      
      <Alert>
        <InfoIcon className="h-4 w-4" />
        <AlertTitle>{t('About RIASEC')}</AlertTitle>
        <AlertDescription>
          {t('Holland\'s RIASEC model categorizes career interests into six types. This assessment helps you explore potential career paths that may align with your interests, but should be used as just one factor in career planning.')}
        </AlertDescription>
      </Alert>
    </div>
  );
}