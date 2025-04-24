import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ContentTypeDistribution, targetTypeLabels } from '@/hooks/use-analytics';

interface ContentTypePieChartProps {
  data: ContentTypeDistribution[];
  title: string;
  description?: string;
}

// Custom colors for the pie chart segments
const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--primary) / 0.8)',
  'hsl(var(--primary) / 0.6)',
  'hsl(var(--primary) / 0.4)',
  'hsl(var(--secondary))',
  'hsl(var(--secondary) / 0.8)',
  'hsl(var(--secondary) / 0.6)',
  'hsl(var(--secondary) / 0.4)',
];

export function ContentTypePieChart({ data, title, description }: ContentTypePieChartProps) {
  // Format data for display
  const chartData = data
    .filter((item) => item.count > 0)
    .map((item) => ({
      name: targetTypeLabels[item.targetType] || item.targetType,
      value: item.count,
    }));

  // Sort by count descending
  chartData.sort((a, b) => b.value - a.value);

  // Calculate total for percentages
  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </CardHeader>
      <CardContent className="pb-4">
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="hsl(var(--primary))"
                dataKey="value"
                label={({ name, percent }) => 
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [`${value} (${((value as number / total) * 100).toFixed(1)}%)`, 'Count']}
                labelFormatter={(name) => `Content Type: ${name}`}
              />
              <Legend layout="horizontal" verticalAlign="bottom" align="center" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}