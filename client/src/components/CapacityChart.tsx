import React from 'react';
import { CapacityDataPoint } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

interface CapacityChartProps {
  data: CapacityDataPoint[];
  title?: string;
  description?: string;
  timeRange: string;
  onTimeRangeChange: (range: string) => void;
}

const CapacityChart: React.FC<CapacityChartProps> = ({ 
  data, 
  title = 'Lambda Capacity Utilization',
  description = 'Average across all functions',
  timeRange,
  onTimeRangeChange
}) => {
  // Get color for each data point based on status
  const getBarColor = (status: string) => {
    switch (status) {
      case 'critical':
        return '#E53935'; // red
      case 'warning':
        return '#FB8C00'; // yellow
      default:
        return '#2196F3'; // blue
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-gray-200 flex flex-row items-center justify-between">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <div className="space-x-2">
          <button 
            className={`px-3 py-1 text-xs rounded-full ${timeRange === 'daily' ? 'bg-[#FF9900] text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            onClick={() => onTimeRangeChange('daily')}
          >
            Daily
          </button>
          <button 
            className={`px-3 py-1 text-xs rounded-full ${timeRange === 'weekly' ? 'bg-[#FF9900] text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            onClick={() => onTimeRangeChange('weekly')}
          >
            Weekly
          </button>
          <button 
            className={`px-3 py-1 text-xs rounded-full ${timeRange === 'monthly' ? 'bg-[#FF9900] text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            onClick={() => onTimeRangeChange('monthly')}
          >
            Monthly
          </button>
        </div>
      </CardHeader>
      <CardContent className="p-5">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
            >
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12, fill: '#6B7280' }} 
                axisLine={{ stroke: '#E5E7EB' }}
                tickLine={false}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#6B7280' }}
                axisLine={{ stroke: '#E5E7EB' }}
                tickLine={false}
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip
                formatter={(value: number) => [`${value}%`, 'Utilization']}
                labelFormatter={(label) => `Day: ${label}`}
                contentStyle={{ 
                  backgroundColor: '#FFFFFF', 
                  border: '1px solid #E5E7EB',
                  borderRadius: '0.375rem',
                  boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
                }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getBarColor(entry.status)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default CapacityChart;
