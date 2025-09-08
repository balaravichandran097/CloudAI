import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Sidebar from '@/components/Sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, ScatterChart, Scatter } from 'recharts';
import { TrendingUpIcon, TrendingDownIcon, AlertTriangleIcon, DollarSignIcon, ZapIcon, ClockIcon, ServerIcon, DownloadIcon, FileTextIcon } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { exportAdvancedAnalytics, exportLambdaFunctions, exportCapacityForecast } from '@/lib/export';

// Advanced analysis interfaces
interface AdvancedAnalyticsData {
  capacityForecast: CapacityForecast[];
  costOptimization: CostOptimization;
  performanceInsights: PerformanceInsights;
  riskAssessment: RiskAssessment;
  recommendations: Recommendation[];
  trends: TrendAnalysis;
  resourceUtilization: ResourceUtilization[];
}

interface CapacityForecast {
  date: string;
  predicted: number;
  confidence: number;
  trend: 'up' | 'down' | 'stable';
}

interface CostOptimization {
  currentMonthlyCost: number;
  potentialSavings: number;
  optimizationOpportunities: {
    rightSizing: number;
    coldStart: number;
    runtimeOptimization: number;
  };
}

interface PerformanceInsights {
  avgDuration: number;
  avgColdStartTime: number;
  errorRate: number;
  throttleRate: number;
  concurrencyUtilization: number;
}

interface RiskAssessment {
  overallScore: number;
  categories: {
    capacity: number;
    performance: number;
    cost: number;
    reliability: number;
  };
}

interface Recommendation {
  id: string;
  type: 'performance' | 'cost' | 'capacity' | 'reliability';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  impact: string;
  effort: 'easy' | 'moderate' | 'complex';
  potentialSavings?: number;
}

interface TrendAnalysis {
  invocations: { date: string; value: number }[];
  duration: { date: string; value: number }[];
  errors: { date: string; value: number }[];
  costs: { date: string; value: number }[];
}

interface ResourceUtilization {
  functionName: string;
  memoryUtilization: number;
  cpuUtilization: number;
  efficiency: number;
  runtime: string;
}

const AdvancedAnalysis: React.FC = () => {
  const [timeRange, setTimeRange] = useState<string>('30d');
  const [analysisType, setAnalysisType] = useState<string>('overview');

  // Fetch advanced analytics data
  const { data: analyticsData, isLoading } = useQuery<AdvancedAnalyticsData>({
    queryKey: ['/api/lambda/advanced-analytics', timeRange],
    queryFn: () => apiRequest('GET', `/api/lambda/advanced-analytics?timeRange=${timeRange}`).then(res => res.json())
  });

  const handleExportReport = () => {
    if (analyticsData) {
      exportAdvancedAnalytics(analyticsData, { format: 'json' });
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEffortIcon = (effort: string) => {
    switch (effort) {
      case 'easy': return <ZapIcon className="h-4 w-4" />;
      case 'moderate': return <ClockIcon className="h-4 w-4" />;
      case 'complex': return <ServerIcon className="h-4 w-4" />;
      default: return <ClockIcon className="h-4 w-4" />;
    }
  };

  const COLORS = ['#FF6B35', '#F7B801', '#6C5CE7', '#2ECC71', '#E17055'];

  if (isLoading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#FF9900]"></div>
              <p className="mt-4 text-gray-600">Loading advanced analysis...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!analyticsData) return null;

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Advanced Analysis</h1>
              <p className="text-sm text-gray-600">Deep insights and predictive analytics for your Lambda functions</p>
            </div>
            <div className="flex space-x-4">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={handleExportReport}>
                <DownloadIcon className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>

          <Tabs value={analysisType} onValueChange={setAnalysisType} className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="forecast">Capacity Forecast</TabsTrigger>
              <TabsTrigger value="cost">Cost Analysis</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Risk Assessment Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Overall Health Score</CardTitle>
                    <Badge variant={analyticsData.riskAssessment.overallScore > 80 ? 'default' : analyticsData.riskAssessment.overallScore > 60 ? 'secondary' : 'destructive'}>
                      {analyticsData.riskAssessment.overallScore}/100
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analyticsData.riskAssessment.overallScore}%</div>
                    <Progress value={analyticsData.riskAssessment.overallScore} className="mt-2" />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Monthly Cost</CardTitle>
                    <DollarSignIcon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">${analyticsData.costOptimization.currentMonthlyCost.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">
                      Potential savings: ${analyticsData.costOptimization.potentialSavings.toLocaleString()}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
                    <ClockIcon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analyticsData.performanceInsights.avgDuration}ms</div>
                    <p className="text-xs text-muted-foreground">
                      Cold start: {analyticsData.performanceInsights.avgColdStartTime}ms
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
                    <AlertTriangleIcon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analyticsData.performanceInsights.errorRate}%</div>
                    <p className="text-xs text-muted-foreground">
                      Throttle rate: {analyticsData.performanceInsights.throttleRate}%
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Performance Trends Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Performance Trends</CardTitle>
                  <CardDescription>Key metrics over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={analyticsData.trends.invocations}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="value" stroke="#FF9900" name="Invocations" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="forecast" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Capacity Forecast</CardTitle>
                  <CardDescription>Predicted capacity utilization for the next 30 days</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={analyticsData.capacityForecast}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="predicted" stroke="#FF9900" name="Predicted Capacity" />
                        <Line type="monotone" dataKey="confidence" stroke="#6C5CE7" name="Confidence %" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="cost" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Cost Breakdown</CardTitle>
                    <CardDescription>Current monthly costs by optimization opportunity</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Right-sizing', value: analyticsData.costOptimization.optimizationOpportunities.rightSizing },
                              { name: 'Cold Start', value: analyticsData.costOptimization.optimizationOpportunities.coldStart },
                              { name: 'Runtime', value: analyticsData.costOptimization.optimizationOpportunities.runtimeOptimization },
                              { name: 'Optimized', value: analyticsData.costOptimization.currentMonthlyCost - analyticsData.costOptimization.potentialSavings }
                            ]}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {[].map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Cost Trends</CardTitle>
                    <CardDescription>Monthly costs over time</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analyticsData.trends.costs}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="value" fill="#FF9900" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="performance" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Resource Utilization</CardTitle>
                  <CardDescription>Memory and CPU efficiency across functions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <ScatterChart data={analyticsData.resourceUtilization}>
                        <CartesianGrid />
                        <XAxis dataKey="memoryUtilization" name="Memory %" />
                        <YAxis dataKey="cpuUtilization" name="CPU %" />
                        <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                        <Scatter dataKey="efficiency" fill="#FF9900" />
                      </ScatterChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="recommendations" className="space-y-6">
              <div className="grid gap-4">
                {analyticsData.recommendations.map((rec) => (
                  <Card key={rec.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <Badge className={getPriorityColor(rec.priority)}>
                            {rec.priority.toUpperCase()}
                          </Badge>
                          <Badge variant="outline" className="flex items-center space-x-1">
                            {getEffortIcon(rec.effort)}
                            <span className="capitalize">{rec.effort}</span>
                          </Badge>
                          <Badge variant="secondary">
                            {rec.type.toUpperCase()}
                          </Badge>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">{rec.title}</h3>
                        <p className="text-gray-600 mb-2">{rec.description}</p>
                        <p className="text-sm text-green-600 font-medium">{rec.impact}</p>
                      </div>
                      <div className="text-right">
                        {rec.potentialSavings && (
                          <div className="text-lg font-bold text-green-600">
                            ${rec.potentialSavings.toLocaleString()}/mo
                          </div>
                        )}
                        <Button variant="outline" size="sm">
                          Apply
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default AdvancedAnalysis;