export interface LambdaFunction {
  id?: number;
  name: string;
  runtime: string;
  region: string;
  eventSources: string[];
  maxCapacity: number;
  maxCapacityUnit: string;
  capacityInfo?: string;
  utilization: number;
  status: string;
}

export interface LambdaDetail {
  id?: number;
  name: string;
  arn?: string;
  runtime: string;
  region: string;
  memorySize?: number;
  timeout?: number;
  maxCapacity: number;
  maxCapacityUnit: string;
  capacityInfo: string;
  currentUtilization: number;
  peakUtilization?: number;
  avgDuration: number;
  p95Duration?: number;
  coldStartPercentage?: number;
  avgColdStartDuration?: number;
  errorRate?: number;
  throttleRate?: number;
  costPerMonth?: number;
  estimatedOptimalMemory?: number;
  estimatedOptimalTimeout?: number;
  memoryUtilization?: number;
  eventSources: LambdaEventSource[];
  invocationPatterns: InvocationPattern[];
  metricHistory?: MetricHistory[];
  recommendations: Recommendation[];
}

export interface LambdaEventSource {
  type: string;
  description?: string;
  status: string;
  details?: Record<string, string>;
  warning?: string;
}

export interface InvocationPattern {
  timestamp: string;
  invocations: number;
}

export interface MetricHistory {
  metricName: string;
  timestamps: string[];
  values: number[];
}

export interface Recommendation {
  type: string;
  title: string;
  description: string;
  impact?: {
    performance: number;
    cost: number;
    reliability: number;
  };
  estimatedSavings?: number;
  actionButton?: string;
}

export interface CapacityDataPoint {
  date: string;
  value: number;
  status: string;
}

export interface SummaryData {
  totalFunctions: number;
  atRiskFunctions: number;
  avgConcurrentExecutions: number;
  totalMonthlyInvocations: number;
  utilizationPercentChange: number;
  atRiskPercentChange: number;
  concurrentExecutionsPercentChange: number;
  totalInvocationsPercentChange: number;
}

export interface PaginationInfo {
  totalItems: number;
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
}

export interface LambdaAnalyticsResponse {
  totalFunctions: number;
  atRiskFunctions: number;
  avgConcurrentExecutions: number;
  totalMonthlyInvocations: number;
  utilizationPercentChange: number;
  atRiskPercentChange: number;
  concurrentExecutionsPercentChange: number;
  totalInvocationsPercentChange: number;
  capacityUtilization: CapacityDataPoint[];
  functions: LambdaFunction[];
  paginationInfo: PaginationInfo;
}

export interface FilterOptions {
  search?: string;
  name?: string;
  region?: string;
  eventSource?: string;
  status?: string;
  timeRange?: string;
  page: number;
  limit: number;
}
