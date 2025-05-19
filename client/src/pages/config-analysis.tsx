import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { fetchLambdaAnalytics, fetchLambdaDetail } from '@/lib/aws';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LambdaFunction, FilterOptions } from '@/types';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts';
import ConfigurationRecommendations from '@/components/ConfigurationRecommendations';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useIsMobile } from '@/hooks/use-mobile';

const ConfigAnalysis: React.FC = () => {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  
  // State for filters and pagination
  const [filters, setFilters] = useState<FilterOptions>({
    search: '',
    region: 'all',
    eventSource: 'all',
    status: 'all',
    timeRange: 'last7days',
    page: 1,
    limit: 10
  });
  
  // State for selected function
  const [selectedFunctionId, setSelectedFunctionId] = useState<number | null>(null);
  
  // Fetch Lambda analytics data
  const { 
    data: analyticsData,
    isLoading: analyticsLoading,
    refetch: refetchAnalytics
  } = useQuery({
    queryKey: ['/api/lambda/analytics', filters],
    queryFn: () => fetchLambdaAnalytics(filters),
    enabled: true,
  });
  
  // Fetch Lambda function detail for selected function
  const {
    data: functionDetail,
    isLoading: detailLoading
  } = useQuery({
    queryKey: ['/api/lambda/functions', selectedFunctionId],
    queryFn: () => selectedFunctionId ? fetchLambdaDetail(selectedFunctionId) : null,
    enabled: selectedFunctionId !== null,
  });
  
  // Handle applying a recommendation
  const handleApplyRecommendation = (type: string, value: number) => {
    toast({
      title: `Configuration update`,
      description: `${type === 'memory' ? 'Memory' : 'Timeout'} would be updated to ${value}${type === 'memory' ? 'MB' : 's'} in a real implementation.`,
    });
  };
  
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
  
  const handleRefreshData = () => {
    refetchAnalytics();
  };
  
  // Select first function by default on first load
  useEffect(() => {
    if (analyticsData?.functions?.length && !selectedFunctionId) {
      setSelectedFunctionId(analyticsData.functions[0].id || null);
    }
  }, [analyticsData, selectedFunctionId]);
  
  // Get data for memory utilization chart
  const getMemoryUtilizationData = () => {
    if (!analyticsData?.functions) return [];
    
    return analyticsData.functions.map(func => ({
      name: func.name,
      value: Math.min(95, 20 + Math.floor(Math.random() * 60)), // Simulated memory utilization
      id: func.id
    })).slice(0, 5); // Show top 5 functions
  };
  
  // Get data for cost optimization potential chart
  const getCostOptimizationData = () => {
    if (!analyticsData?.functions) return [];
    
    return analyticsData.functions.map(func => ({
      name: func.name,
      value: Math.floor(Math.random() * 25), // Simulated cost savings percentage
      id: func.id
    })).sort((a, b) => b.value - a.value).slice(0, 5); // Show top 5 functions with highest savings
  };
  
  const handleChartBarClick = (data: any) => {
    if (data && data.id) {
      setSelectedFunctionId(data.id);
    }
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
          filters={{
            search: filters.search,
            region: filters.region,
            eventSource: filters.eventSource,
            status: filters.status,
            timeRange: filters.timeRange
          }}
        />
        
        <main className="flex-1 overflow-y-auto p-6 bg-gray-100">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Configuration Analysis</h1>
            <p className="text-gray-600">Optimize your Lambda configurations and reduce costs</p>
          </div>
          
          {analyticsLoading ? (
            <div className="flex items-center justify-center mt-10">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#FF9900]"></div>
              <span className="ml-2 text-gray-600">Loading data...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left column - Charts */}
              <div className="space-y-6">
                <Tabs defaultValue="memory" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="memory">Memory Utilization</TabsTrigger>
                    <TabsTrigger value="cost">Cost Optimization</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="memory">
                    <Card>
                      <CardHeader>
                        <CardTitle>Memory Utilization by Function</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={getMemoryUtilizationData()}
                              margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                              layout="vertical"
                            >
                              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                              <XAxis type="number" domain={[0, 100]} />
                              <YAxis 
                                type="category" 
                                dataKey="name" 
                                tick={{ fontSize: 12 }}
                                width={150}
                              />
                              <Tooltip
                                formatter={(value) => [`${value}%`, 'Memory Utilization']}
                              />
                              <Bar 
                                dataKey="value" 
                                fill="#4F46E5" 
                                radius={[0, 4, 4, 0]} 
                                onClick={handleChartBarClick}
                                cursor="pointer"
                              >
                                {getMemoryUtilizationData().map((entry, index) => (
                                  <Cell 
                                    key={`cell-${index}`} 
                                    fill={entry.id === selectedFunctionId ? '#FF9900' : '#4F46E5'} 
                                  />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="text-sm text-gray-500 mt-2">
                          Click on a bar to view function details and recommendations
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                  
                  <TabsContent value="cost">
                    <Card>
                      <CardHeader>
                        <CardTitle>Cost Optimization Potential</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={getCostOptimizationData()}
                              margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                              layout="vertical"
                            >
                              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                              <XAxis type="number" domain={[0, 30]} />
                              <YAxis 
                                type="category" 
                                dataKey="name" 
                                tick={{ fontSize: 12 }}
                                width={150}
                              />
                              <Tooltip
                                formatter={(value) => [`${value}%`, 'Potential Savings']}
                              />
                              <Bar 
                                dataKey="value" 
                                fill="#10B981" 
                                radius={[0, 4, 4, 0]} 
                                onClick={handleChartBarClick}
                                cursor="pointer"
                              >
                                {getCostOptimizationData().map((entry, index) => (
                                  <Cell 
                                    key={`cell-${index}`} 
                                    fill={entry.id === selectedFunctionId ? '#FF9900' : '#10B981'} 
                                  />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="text-sm text-gray-500 mt-2">
                          Estimated percentage of cost that could be saved with optimizations
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
                
                {/* Function List */}
                <Card>
                  <CardHeader>
                    <CardTitle>Functions Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr>
                            <th className="text-left pb-3 font-medium text-gray-500">Name</th>
                            <th className="text-right pb-3 font-medium text-gray-500">Memory</th>
                            <th className="text-right pb-3 font-medium text-gray-500">Timeout</th>
                            <th className="text-right pb-3 font-medium text-gray-500">Utilization</th>
                          </tr>
                        </thead>
                        <tbody>
                          {analyticsData?.functions.slice(0, 5).map((func) => (
                            <tr 
                              key={func.id} 
                              className={`border-t cursor-pointer hover:bg-gray-50 ${func.id === selectedFunctionId ? 'bg-blue-50' : ''}`}
                              onClick={() => setSelectedFunctionId(func.id || null)}
                            >
                              <td className="py-3 font-mono text-xs">{func.name}</td>
                              <td className="py-3 text-right">{Math.floor(Math.random() * 512) + 128} MB</td>
                              <td className="py-3 text-right">{Math.floor(Math.random() * 60) + 3} sec</td>
                              <td className="py-3 text-right">{func.utilization}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Right column - Function details and recommendations */}
              <div className="space-y-6">
                {detailLoading ? (
                  <Card>
                    <CardContent className="flex items-center justify-center py-10">
                      <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-[#FF9900]"></div>
                      <span className="ml-2 text-gray-600">Loading function details...</span>
                    </CardContent>
                  </Card>
                ) : functionDetail ? (
                  <>
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center">
                          <span className="mr-2 font-mono">{functionDetail.name}</span>
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                            {functionDetail.runtime}
                          </span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div>
                            <p className="text-xs text-gray-500">Region</p>
                            <p className="font-medium">{functionDetail.region}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Memory</p>
                            <p className="font-medium">{functionDetail.memorySize || 'N/A'} MB</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Timeout</p>
                            <p className="font-medium">{functionDetail.timeout || 'N/A'} sec</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Cost/Month</p>
                            <p className="font-medium">${functionDetail.costPerMonth?.toFixed(2) || 'N/A'}</p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div>
                            <p className="text-xs text-gray-500">Avg Duration</p>
                            <p className="font-medium">{functionDetail.avgDuration} ms</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Error Rate</p>
                            <p className={`font-medium ${(functionDetail.errorRate || 0) > 5 ? 'text-red-600' : ''}`}>
                              {functionDetail.errorRate?.toFixed(1) || '0'}%
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Cold Start %</p>
                            <p className={`font-medium ${(functionDetail.coldStartPercentage || 0) > 15 ? 'text-amber-600' : ''}`}>
                              {functionDetail.coldStartPercentage?.toFixed(1) || '0'}%
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Memory Util.</p>
                            <p className="font-medium">{functionDetail.memoryUtilization || '0'}%</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <ConfigurationRecommendations 
                      lambdaDetail={functionDetail}
                      onApplyRecommendation={handleApplyRecommendation}
                    />
                  </>
                ) : (
                  <Card>
                    <CardContent className="py-10 text-center">
                      <p className="text-gray-500">Select a function to view details and recommendations</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ConfigAnalysis;