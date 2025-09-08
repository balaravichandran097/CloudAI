import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { fetchLambdaAnalytics, fetchLambdaDetail, initializeSampleData } from '@/lib/aws';
import { LambdaFunction, FilterOptions, LambdaDetail } from '@/types';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';
import SummaryCard from '@/components/SummaryCard';
import CapacityChart from '@/components/CapacityChart';
import LambdaTable from '@/components/LambdaTable';
import LambdaDetailModal from '@/components/LambdaDetailModal';
import BulkOperations from '@/components/BulkOperations';

const Dashboard: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // State for filters and pagination
  const [filters, setFilters] = useState<FilterOptions>({
    search: '',
    region: 'all',
    eventSource: 'all',
    status: 'all',
    timeRange: 'last24hours',
    page: 1,
    limit: 5
  });
  
  // State for chart time range
  const [chartTimeRange, setChartTimeRange] = useState<string>('weekly');
  
  // State for sorting
  const [sortBy, setSortBy] = useState<string>('utilization');
  
  // State for bulk operations
  const [selectedFunctions, setSelectedFunctions] = useState<number[]>([]);
  
  // State for function detail modal
  const [selectedFunctionId, setSelectedFunctionId] = useState<number | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState<boolean>(false);
  
  // Fetch Lambda analytics data
  const { 
    data: analyticsData,
    isLoading: analyticsLoading, 
    error: analyticsError,
    refetch: refetchAnalytics
  } = useQuery({
    queryKey: ['/api/lambda/analytics', filters],
    queryFn: () => fetchLambdaAnalytics(filters),
    enabled: true,
  });
  
  // Fetch Lambda function detail
  const {
    data: functionDetail,
    isLoading: detailLoading,
    error: detailError
  } = useQuery({
    queryKey: ['/api/lambda/functions', selectedFunctionId],
    queryFn: () => selectedFunctionId ? fetchLambdaDetail(selectedFunctionId) : null,
    enabled: selectedFunctionId !== null,
  });
  
  // Initialize sample data on first load
  useEffect(() => {
    const initializeData = async () => {
      try {
        await initializeSampleData();
        refetchAnalytics();
      } catch (error) {
        toast({
          title: "Error initializing data",
          description: "Failed to initialize sample data. Please try again.",
          variant: "destructive",
        });
      }
    };
    
    initializeData();
  }, []);
  
  // Handle filter changes
  const handleSearchChange = (value: string) => {
    setFilters(prev => ({ ...prev, search: value, page: 1 }));
  };
  
  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };
  
  const handleTimeRangeChange = (value: string) => {
    setFilters(prev => ({ ...prev, timeRange: value }));
  };
  
  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };
  
  const handleChartTimeRangeChange = (range: string) => {
    setChartTimeRange(range);
  };
  
  const handleSortChange = (field: string) => {
    setSortBy(field);
    // In a real implementation, this would also update the API request
  };
  
  const handleRefreshData = () => {
    refetchAnalytics();
  };

  // Bulk operations handlers
  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      const allFunctionIds = analyticsData?.functions.map(fn => fn.id) || [];
      setSelectedFunctions(allFunctionIds);
    } else {
      setSelectedFunctions([]);
    }
  };

  const handleSelectFunction = (functionId: number, selected: boolean) => {
    setSelectedFunctions(prev => {
      if (selected) {
        return [...prev, functionId];
      } else {
        return prev.filter(id => id !== functionId);
      }
    });
  };

  const handleClearSelection = () => {
    setSelectedFunctions([]);
  };
  
  // Handle opening function detail modal
  const handleFunctionClick = (functionId: number) => {
    setSelectedFunctionId(functionId);
    setDetailModalOpen(true);
  };
  
  // Handle closing function detail modal
  const handleCloseDetailModal = () => {
    setDetailModalOpen(false);
    setSelectedFunctionId(null);
  };
  
  return (
    <div className="bg-gray-100 h-screen flex overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <Topbar 
          onSearchChange={handleSearchChange}
          onFilterChange={handleFilterChange}
          onTimeRangeChange={handleTimeRangeChange}
          onRefreshData={handleRefreshData}
          exportData={analyticsData?.functions}
          filters={{
            search: filters.search,
            region: filters.region,
            eventSource: filters.eventSource,
            status: filters.status,
            timeRange: filters.timeRange
          }}
        />
        
        <main className="flex-1 overflow-y-auto p-6 bg-gray-100">
          {analyticsLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#FF9900]"></div>
              <span className="ml-2 text-gray-600">Loading data...</span>
            </div>
          ) : analyticsError ? (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">Failed to load analytics data. Please try again.</span>
            </div>
          ) : analyticsData && (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <SummaryCard 
                  title="Total Lambda Functions"
                  value={analyticsData.totalFunctions}
                  percentChange={analyticsData.utilizationPercentChange}
                  icon="code"
                />
                
                <SummaryCard 
                  title="At Risk Functions"
                  value={analyticsData.atRiskFunctions}
                  percentChange={analyticsData.atRiskPercentChange}
                  icon="warning"
                />
                
                <SummaryCard 
                  title="Avg. Concurrent Executions"
                  value={analyticsData.avgConcurrentExecutions}
                  percentChange={analyticsData.concurrentExecutionsPercentChange}
                  icon="bolt"
                />
                
                <SummaryCard 
                  title="Total Monthly Invocations"
                  value={analyticsData.totalMonthlyInvocations}
                  percentChange={analyticsData.totalInvocationsPercentChange}
                  icon="chart"
                />
              </div>
              
              {/* Capacity Utilization Chart */}
              <div className="mb-6">
                <CapacityChart 
                  data={analyticsData.capacityUtilization}
                  timeRange={chartTimeRange}
                  onTimeRangeChange={handleChartTimeRangeChange}
                />
              </div>
              
              {/* Bulk Operations */}
              <BulkOperations
                selectedFunctions={selectedFunctions}
                allFunctions={(() => {
                  const functions = [...analyticsData.functions];
                  return functions.sort((a, b) => {
                    switch (sortBy) {
                      case 'name':
                        return a.name.localeCompare(b.name);
                      case 'runtime':
                        return a.runtime.localeCompare(b.runtime);
                      case 'region':
                        return a.region.localeCompare(b.region);
                      case 'utilization':
                      default:
                        return b.utilization - a.utilization;
                    }
                  });
                })()}
                onSelectAll={handleSelectAll}
                onSelectFunction={handleSelectFunction}
                onClearSelection={handleClearSelection}
              />
              
              {/* Lambda Functions Table */}
              <LambdaTable 
                functions={(() => {
                  const functions = [...analyticsData.functions];
                  return functions.sort((a, b) => {
                    switch (sortBy) {
                      case 'name':
                        return a.name.localeCompare(b.name);
                      case 'runtime':
                        return a.runtime.localeCompare(b.runtime);
                      case 'region':
                        return a.region.localeCompare(b.region);
                      case 'utilization':
                      default:
                        return b.utilization - a.utilization;
                    }
                  });
                })()}
                paginationInfo={analyticsData.paginationInfo}
                onPageChange={handlePageChange}
                onFunctionClick={handleFunctionClick}
                sortBy={sortBy}
                onSortChange={handleSortChange}
                selectedFunctions={selectedFunctions}
                onSelectFunction={handleSelectFunction}
              />
            </>
          )}
        </main>
      </div>
      
      {/* Function Detail Modal */}
      <LambdaDetailModal 
        open={detailModalOpen}
        onClose={handleCloseDetailModal}
        lambdaDetail={functionDetail as LambdaDetail | null}
        loading={detailLoading}
      />
    </div>
  );
};

export default Dashboard;
