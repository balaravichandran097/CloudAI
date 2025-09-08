import React, { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { refreshLambdaData } from '@/lib/aws';
import { exportLambdaFunctions } from '@/lib/export';
import { BellIcon, SearchIcon, DownloadIcon, ChartLineIcon, RefreshCcwIcon, ChevronDownIcon } from 'lucide-react';
import { TIME_RANGE_OPTIONS, AWS_REGIONS, EVENT_SOURCE_TYPES, CAPACITY_STATUS_TYPES } from '@/lib/aws';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface TopbarProps {
  onSearchChange: (value: string) => void;
  onFilterChange: (key: string, value: string) => void;
  onTimeRangeChange: (value: string) => void;
  onRefreshData: () => void;
  exportData?: any[];
  filters: {
    search: string;
    region: string;
    eventSource: string;
    status: string;
    timeRange: string;
  };
}

const Topbar: React.FC<TopbarProps> = ({ 
  onSearchChange, 
  onFilterChange, 
  onTimeRangeChange, 
  onRefreshData, 
  exportData,
  filters 
}) => {
  const { toast } = useToast();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshLambdaData();
      onRefreshData();
      toast({
        title: "Data refreshed",
        description: "Lambda functions data has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error refreshing data",
        description: "Failed to refresh Lambda functions data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setRefreshing(false);
    }
  };

  const handleExport = (format: 'csv' | 'json') => {
    if (exportData && exportData.length > 0) {
      exportLambdaFunctions(exportData, { format });
      toast({
        title: "Export successful",
        description: `Lambda functions data exported as ${format.toUpperCase()} file.`,
      });
    } else {
      toast({
        title: "No data to export",
        description: "Please ensure there are Lambda functions to export.",
        variant: "destructive",
      });
    }
  };

  return (
    <header className="bg-white shadow-sm z-10">
      <div className="px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-500">Lambda Capacity Analyzer</h1>
          <p className="text-sm text-neutral-300">Automatically calculate maximum invocation capacity</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <Select value={filters.timeRange} onValueChange={(value) => onTimeRangeChange(value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              {TIME_RANGE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button 
            variant="outline" 
            onClick={handleRefresh} 
            disabled={refreshing}
            className="flex items-center gap-2"
          >
            <RefreshCcwIcon className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh Data
          </Button>
          
          <div className="bg-[#FF9900] text-white rounded-full w-8 h-8 flex items-center justify-center cursor-pointer">
            <BellIcon className="h-4 w-4" />
          </div>
        </div>
      </div>
      
      <div className="border-t border-gray-200 px-6 py-3 bg-gray-50 flex items-center">
        <div className="w-64 relative">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <SearchIcon className="h-4 w-4 text-gray-400" />
          </div>
          <Input 
            type="text" 
            placeholder="Search functions..." 
            className="pl-10" 
            value={filters.search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        
        <div className="ml-4 flex items-center space-x-2">
          <span className="text-sm text-gray-700">Filter by:</span>
          
          <Select value={filters.region} onValueChange={(value) => onFilterChange('region', value)}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Select region" />
            </SelectTrigger>
            <SelectContent>
              {AWS_REGIONS.map((region) => (
                <SelectItem key={region.value} value={region.value}>{region.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={filters.eventSource} onValueChange={(value) => onFilterChange('eventSource', value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select event source" />
            </SelectTrigger>
            <SelectContent>
              {EVENT_SOURCE_TYPES.map((source) => (
                <SelectItem key={source.value} value={source.value}>{source.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={filters.status} onValueChange={(value) => onFilterChange('status', value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              {CAPACITY_STATUS_TYPES.map((status) => (
                <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="ml-auto">
          <div className="flex items-center space-x-2 mr-2">
            <Button variant="outline" onClick={() => handleExport('csv')}>
              <DownloadIcon className="h-4 w-4 mr-1" />
              Export CSV
            </Button>
            <Button variant="outline" onClick={() => handleExport('json')}>
              <DownloadIcon className="h-4 w-4 mr-1" />
              Export JSON
            </Button>
          </div>
          <Button className="bg-[#FF9900] hover:bg-[#FFAC31]" onClick={() => window.location.href = '/metrics'}>
            <ChartLineIcon className="h-4 w-4 mr-1" />
            Advanced Analysis
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
