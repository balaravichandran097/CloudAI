import React from 'react';
import { formatLargeNumber, getChangePercentClasses, getChangePercentIcon } from '@/lib/colorUtils';
import { ArrowUpIcon, ArrowDownIcon, MinusIcon, CodeIcon, TriangleAlert, BoltIcon, BarChartIcon } from 'lucide-react';

interface SummaryCardProps {
  title: string;
  value: number;
  percentChange: number;
  icon: 'code' | 'warning' | 'bolt' | 'chart';
  iconColorClass?: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ 
  title, 
  value, 
  percentChange, 
  icon, 
  iconColorClass = 'blue' 
}) => {
  const getIcon = () => {
    switch (icon) {
      case 'code':
        return <CodeIcon className="text-xl" />;
      case 'warning':
        return <TriangleAlert className="text-xl" />;
      case 'bolt':
        return <BoltIcon className="text-xl" />;
      case 'chart':
        return <BarChartIcon className="text-xl" />;
      default:
        return <CodeIcon className="text-xl" />;
    }
  };

  const getIconBgClass = () => {
    switch (icon) {
      case 'code':
        return 'bg-blue-100 text-blue-600';
      case 'warning':
        return 'bg-yellow-100 text-yellow-600';
      case 'bolt':
        return 'bg-green-100 text-green-600';
      case 'chart':
        return 'bg-purple-100 text-purple-600';
      default:
        return 'bg-blue-100 text-blue-600';
    }
  };

  const getChangeIcon = () => {
    if (percentChange > 0) {
      return <ArrowUpIcon className="h-4 w-4 mr-1" />;
    } else if (percentChange < 0) {
      return <ArrowDownIcon className="h-4 w-4 mr-1" />;
    }
    return <MinusIcon className="h-4 w-4 mr-1" />;
  };

  return (
    <div className="bg-white rounded-lg shadow p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h3 className="text-2xl font-semibold">{formatLargeNumber(value)}</h3>
        </div>
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getIconBgClass()}`}>
          {getIcon()}
        </div>
      </div>
      <div className="mt-2 text-sm text-gray-600">
        <span className={getChangePercentClasses(percentChange)}>
          {getChangeIcon()}
          {Math.abs(percentChange)}%
        </span> from last period
      </div>
    </div>
  );
};

export default SummaryCard;
