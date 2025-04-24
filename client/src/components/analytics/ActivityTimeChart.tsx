import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ActivityTrend } from '@/hooks/use-analytics';
import { format, parseISO } from 'date-fns';

interface ActivityTimeChartProps {
  data: ActivityTrend[];
  title: string;
  description?: string;
}

export function ActivityTimeChart({ data, title, description }: ActivityTimeChartProps) {
  // Format data for display - parse date strings and format them
  const chartData = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((item) => ({
      date: format(parseISO(item.date), 'MMM dd'),
      count: item.count,
      tooltip: format(parseISO(item.date), 'PPP'),
    }));

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </CardHeader>
      <CardContent className="pb-4">
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                allowDecimals={false}
                domain={[0, 'auto']}
              />
              <Tooltip
                labelFormatter={(label) => {
                  const item = chartData.find((item) => item.date === label);
                  return item ? item.tooltip : label;
                }}
                formatter={(value) => [`${value}`, 'Activities']}
              />
              <Line 
                type="monotone" 
                dataKey="count" 
                stroke="hsl(var(--primary))" 
                activeDot={{ r: 6 }} 
                strokeWidth={2} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}