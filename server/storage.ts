import { 
  users, type User, type InsertUser,
  lambdaFunctions, type LambdaFunction, type InsertLambdaFunction,
  lambdaMetrics, type LambdaMetric, type InsertLambdaMetric,
  type LambdaAnalyticsResponse, type LambdaDetailResponse
} from "@shared/schema";

// Interface for storage operations
export interface IStorage {
  // User operations (kept from original)
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Lambda function operations
  getLambdaFunctions(page: number, limit: number, filters?: Record<string, any>): Promise<LambdaFunction[]>;
  getLambdaFunctionById(id: number): Promise<LambdaFunction | undefined>;
  getLambdaFunctionByName(name: string): Promise<LambdaFunction | undefined>;
  getLambdaFunctionByArn(arn: string): Promise<LambdaFunction | undefined>;
  createLambdaFunction(lambdaFunction: InsertLambdaFunction): Promise<LambdaFunction>;
  updateLambdaFunction(id: number, updates: Partial<LambdaFunction>): Promise<LambdaFunction | undefined>;
  deleteLambdaFunction(id: number): Promise<boolean>;
  
  // Lambda metrics operations
  getLambdaMetrics(functionId: number, startTime?: Date, endTime?: Date): Promise<LambdaMetric[]>;
  createLambdaMetric(metric: InsertLambdaMetric): Promise<LambdaMetric>;
  
  // Lambda analytics
  getLambdaAnalytics(page: number, limit: number, filters?: Record<string, any>, timeRange?: string): Promise<LambdaAnalyticsResponse>;
  getLambdaDetail(functionId: number): Promise<LambdaDetailResponse | undefined>;
  getAdvancedAnalytics(timeRange: string): Promise<any>;
}

export class MemStorage implements IStorage {
  // Internal storage
  private users: Map<number, User>;
  private lambdaFunctions: Map<number, LambdaFunction>;
  private lambdaMetrics: Map<number, LambdaMetric[]>;
  private currentUserId: number;
  private currentLambdaFunctionId: number;
  private currentLambdaMetricId: number;

  constructor() {
    this.users = new Map();
    this.lambdaFunctions = new Map();
    this.lambdaMetrics = new Map();
    this.currentUserId = 1;
    this.currentLambdaFunctionId = 1;
    this.currentLambdaMetricId = 1;
  }

  // User operations (kept from original)
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Lambda function operations
  async getLambdaFunctions(page: number = 1, limit: number = 10, filters?: Record<string, any>): Promise<LambdaFunction[]> {
    let functions = Array.from(this.lambdaFunctions.values());
    
    if (filters) {
      if (filters.name) {
        functions = functions.filter(fn => fn.name.toLowerCase().includes(filters.name.toLowerCase()));
      }
      if (filters.region && filters.region !== 'all') {
        functions = functions.filter(fn => fn.region === filters.region);
      }
      if (filters.status && filters.status !== 'all') {
        functions = functions.filter(fn => fn.status === filters.status);
      }
      if (filters.eventSource && filters.eventSource !== 'all') {
        functions = functions.filter(fn => {
          const sources = fn.eventSources as string[];
          return sources && sources.includes(filters.eventSource);
        });
      }
    }
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    return functions.slice(startIndex, endIndex);
  }

  async getLambdaFunctionById(id: number): Promise<LambdaFunction | undefined> {
    return this.lambdaFunctions.get(id);
  }

  async getLambdaFunctionByName(name: string): Promise<LambdaFunction | undefined> {
    return Array.from(this.lambdaFunctions.values()).find(
      (fn) => fn.name === name,
    );
  }

  async getLambdaFunctionByArn(arn: string): Promise<LambdaFunction | undefined> {
    return Array.from(this.lambdaFunctions.values()).find(
      (fn) => fn.arn === arn,
    );
  }

  async createLambdaFunction(lambdaFunction: InsertLambdaFunction): Promise<LambdaFunction> {
    const id = this.currentLambdaFunctionId++;
    const newFunction: LambdaFunction = { 
      ...lambdaFunction, 
      id,
      runtime: lambdaFunction.runtime || null,
      memorySize: lambdaFunction.memorySize || null,
      timeout: lambdaFunction.timeout || null,
      lastUpdated: lambdaFunction.lastUpdated || null,
      eventSources: lambdaFunction.eventSources || null,
      maxCapacity: lambdaFunction.maxCapacity || null,
      currentUtilization: lambdaFunction.currentUtilization || null
    };
    this.lambdaFunctions.set(id, newFunction);
    return newFunction;
  }

  async updateLambdaFunction(id: number, updates: Partial<LambdaFunction>): Promise<LambdaFunction | undefined> {
    const existingFunction = this.lambdaFunctions.get(id);
    if (!existingFunction) {
      return undefined;
    }
    
    const updatedFunction = { ...existingFunction, ...updates };
    this.lambdaFunctions.set(id, updatedFunction);
    return updatedFunction;
  }

  async deleteLambdaFunction(id: number): Promise<boolean> {
    return this.lambdaFunctions.delete(id);
  }

  // Lambda metrics operations
  async getLambdaMetrics(functionId: number, startTime?: Date, endTime?: Date): Promise<LambdaMetric[]> {
    const metrics = this.lambdaMetrics.get(functionId) || [];
    
    if (!startTime && !endTime) {
      return metrics;
    }
    
    return metrics.filter(metric => {
      const metricTime = new Date(metric.timestamp);
      if (startTime && metricTime < startTime) {
        return false;
      }
      if (endTime && metricTime > endTime) {
        return false;
      }
      return true;
    });
  }

  async createLambdaMetric(metric: InsertLambdaMetric): Promise<LambdaMetric> {
    const id = this.currentLambdaMetricId++;
    const newMetric: LambdaMetric = { 
      ...metric, 
      id,
      invocations: metric.invocations || null,
      errors: metric.errors || null,
      throttles: metric.throttles || null,
      duration: metric.duration || null,
      concurrentExecutions: metric.concurrentExecutions || null,
      memoryUsed: metric.memoryUsed || null
    };
    
    const existingMetrics = this.lambdaMetrics.get(metric.functionId) || [];
    existingMetrics.push(newMetric);
    this.lambdaMetrics.set(metric.functionId, existingMetrics);
    
    return newMetric;
  }

  // Lambda analytics
  async getLambdaAnalytics(page: number = 1, limit: number = 10, filters?: Record<string, any>, timeRange: string = 'last24hours'): Promise<LambdaAnalyticsResponse> {
    const functions = await this.getLambdaFunctions(page, limit, filters);
    const totalFunctions = Array.from(this.lambdaFunctions.values()).length;
    const atRiskFunctions = Array.from(this.lambdaFunctions.values()).filter(fn => fn.status === 'At Risk').length;
    
    // Example data for the response
    // In a real implementation, these would be calculated from the actual metrics
    const response: LambdaAnalyticsResponse = {
      totalFunctions,
      atRiskFunctions,
      avgConcurrentExecutions: 1284,
      totalMonthlyInvocations: 68200000,
      utilizationPercentChange: 12,
      atRiskPercentChange: 8,
      concurrentExecutionsPercentChange: 23,
      totalInvocationsPercentChange: 17,
      capacityUtilization: [
        { date: 'Mon', value: 30, status: 'normal' },
        { date: 'Tue', value: 40, status: 'normal' },
        { date: 'Wed', value: 35, status: 'normal' },
        { date: 'Thu', value: 50, status: 'normal' },
        { date: 'Fri', value: 60, status: 'normal' },
        { date: 'Sat', value: 75, status: 'warning' },
        { date: 'Sun', value: 90, status: 'critical' },
        { date: 'Mon', value: 70, status: 'warning' },
        { date: 'Tue', value: 45, status: 'normal' },
        { date: 'Wed', value: 38, status: 'normal' },
        { date: 'Thu', value: 42, status: 'normal' },
        { date: 'Fri', value: 30, status: 'normal' }
      ],
      functions: functions.map(fn => ({
        id: fn.id,
        name: fn.name,
        runtime: fn.runtime || 'Unknown',
        region: fn.region,
        eventSources: fn.eventSources as string[] || [],
        maxCapacity: fn.maxCapacity || 0,
        maxCapacityUnit: '/min',
        capacityInfo: fn.maxCapacity ? `${fn.maxCapacity}/min` : 'Unknown',
        utilization: fn.currentUtilization || 0,
        status: fn.status
      })),
      paginationInfo: {
        totalItems: totalFunctions,
        currentPage: page,
        totalPages: Math.ceil(totalFunctions / limit),
        itemsPerPage: limit
      }
    };
    
    return response;
  }

  async getLambdaDetail(functionId: number): Promise<LambdaDetailResponse | undefined> {
    const fn = await this.getLambdaFunctionById(functionId);
    if (!fn) {
      return undefined;
    }
    
    // Calculate function metrics based on metrics history
    const metrics = this.lambdaMetrics.get(functionId) || [];
    const memorySize = fn.memorySize || 128;
    const timeout = fn.timeout || 30;
    const currentUtilization = fn.currentUtilization || 0;
    
    // Calculate error and throttle rates from metrics
    const totalInvocations = metrics.reduce((sum, m) => sum + (m.invocations || 0), 0);
    const totalErrors = metrics.reduce((sum, m) => sum + (m.errors || 0), 0);
    const totalThrottles = metrics.reduce((sum, m) => sum + (m.throttles || 0), 0);
    
    const errorRate = totalInvocations > 0 ? (totalErrors / totalInvocations) * 100 : 0;
    const throttleRate = totalInvocations > 0 ? (totalThrottles / totalInvocations) * 100 : 0;
    
    // Calculate memory utilization (simulated)
    const memoryUtilization = Math.min(95, 40 + Math.floor(Math.random() * 40));
    
    // Calculate cold start percentage (simulated)
    const coldStartPercentage = Math.min(35, 5 + Math.floor(Math.random() * 20));
    const avgColdStartDuration = 200 + Math.floor(Math.random() * 800);
    
    // Calculate cost (simplified estimate)
    // AWS Lambda pricing formula: $0.0000166667 per GB-second
    const avgDuration = 245; // milliseconds
    const durationInSeconds = avgDuration / 1000;
    const memoryInGB = memorySize / 1024;
    const avgCostPerInvocation = 0.0000166667 * memoryInGB * durationInSeconds;
    const estimatedMonthlyInvocations = totalInvocations > 0 ? totalInvocations * 30 : 1000000;
    const costPerMonth = avgCostPerInvocation * estimatedMonthlyInvocations;
    
    // Generate memory optimization suggestions
    let estimatedOptimalMemory: number | undefined;
    let estimatedOptimalTimeout: number | undefined;
    let estimatedSavings = 0;
    
    // If memory utilization is low, suggest reducing memory
    if (memoryUtilization < 50 && memorySize > 128) {
      const suggestedMemory = Math.max(128, memorySize - 256);
      estimatedOptimalMemory = suggestedMemory;
      
      // Calculate potential savings
      const newMemoryInGB = suggestedMemory / 1024;
      const newCostPerInvocation = 0.0000166667 * newMemoryInGB * durationInSeconds;
      const newMonthlyCost = newCostPerInvocation * estimatedMonthlyInvocations;
      estimatedSavings = costPerMonth - newMonthlyCost;
    }
    
    // If avg duration is much less than timeout, suggest reducing timeout
    if (timeout > 60 && durationInSeconds < timeout / 5) {
      estimatedOptimalTimeout = Math.max(10, Math.ceil(durationInSeconds * 5)); // 5x margin
    }
    
    // Generate metric history data for visualization
    const metricHistory = [
      {
        metricName: 'Invocations',
        timestamps: Array.from({ length: 30 }, (_, i) => `Day ${i+1}`),
        values: Array.from({ length: 30 }, () => Math.floor(Math.random() * 5000))
      },
      {
        metricName: 'Duration (ms)',
        timestamps: Array.from({ length: 30 }, (_, i) => `Day ${i+1}`),
        values: Array.from({ length: 30 }, () => 200 + Math.floor(Math.random() * 300))
      },
      {
        metricName: 'Error Rate (%)',
        timestamps: Array.from({ length: 30 }, (_, i) => `Day ${i+1}`),
        values: Array.from({ length: 30 }, () => Math.min(12, Math.random() * 5))
      },
      {
        metricName: 'Memory Utilization (%)',
        timestamps: Array.from({ length: 30 }, (_, i) => `Day ${i+1}`),
        values: Array.from({ length: 30 }, () => 30 + Math.floor(Math.random() * 50))
      }
    ];
    
    // Generate recommendations based on metrics
    const recommendations = [];
    
    // High utilization recommendation
    if (currentUtilization > 80) {
      recommendations.push({
        type: 'warning',
        title: 'Increase concurrency limit',
        description: 'Current utilization is consistently above 80%, which could lead to throttling during peak times.',
        impact: {
          performance: 9,
          cost: 5,
          reliability: 8
        },
        actionButton: 'Apply Recommendation'
      });
    }
    
    // Cold start recommendation
    if (coldStartPercentage > 15) {
      recommendations.push({
        type: 'info',
        title: 'Enable provisioned concurrency',
        description: 'Reduce cold starts and ensure consistent performance with provisioned concurrency.',
        impact: {
          performance: 8,
          cost: 3,
          reliability: 7
        },
        actionButton: 'Learn More'
      });
    }
    
    // Memory optimization recommendation
    if (estimatedOptimalMemory) {
      recommendations.push({
        type: 'info',
        title: 'Optimize memory configuration',
        description: `Your function appears to be over-provisioned. Consider reducing memory from ${memorySize}MB to ${estimatedOptimalMemory}MB to save costs while maintaining performance.`,
        impact: {
          performance: 4,
          cost: 9,
          reliability: 5
        },
        estimatedSavings,
        actionButton: 'Optimize Memory'
      });
    }
    
    // Timeout optimization recommendation
    if (estimatedOptimalTimeout) {
      recommendations.push({
        type: 'info',
        title: 'Optimize timeout configuration',
        description: `Your function timeout (${timeout}s) is much higher than needed based on observed execution times. Consider reducing to ${estimatedOptimalTimeout}s.`,
        impact: {
          performance: 3,
          cost: 6,
          reliability: 4
        },
        actionButton: 'Optimize Timeout'
      });
    }
    
    // Error rate recommendation
    if (errorRate > 5) {
      recommendations.push({
        type: 'critical',
        title: 'Investigate high error rate',
        description: `Your function has a ${errorRate.toFixed(1)}% error rate, which is above the recommended threshold of 5%. Investigate logs to identify the cause.`,
        impact: {
          performance: 7,
          cost: 8,
          reliability: 10
        },
        actionButton: 'View Logs'
      });
    }
    
    return {
      id: fn.id,
      name: fn.name,
      arn: fn.arn,
      runtime: fn.runtime || 'Unknown',
      region: fn.region,
      memorySize,
      timeout,
      maxCapacity: fn.maxCapacity || 0,
      maxCapacityUnit: '/min',
      capacityInfo: 'Based on concurrency',
      currentUtilization,
      peakUtilization: Math.min(100, currentUtilization + 10),
      avgDuration,
      p95Duration: 420,
      coldStartPercentage,
      avgColdStartDuration,
      errorRate,
      throttleRate,
      costPerMonth,
      estimatedOptimalMemory,
      estimatedOptimalTimeout,
      memoryUtilization,
      eventSources: [
        {
          type: 'API Gateway',
          description: 'Main event source',
          status: 'Active',
          details: {
            'API Endpoint': 'https://api.example.com/v1/process',
            'Method': 'POST',
            'Rate Limiting': '5,000 requests per second',
            'Avg. Request Size': '8.4 KB'
          },
          warning: throttleRate > 1 ? 'API Gateway throttling detected during peak hours' : undefined
        },
        {
          type: 'EventBridge',
          description: 'Scheduled trigger',
          status: 'Active',
          details: {
            'Schedule': 'Every 5 minutes',
            'Payload Size': '1.2 KB (fixed)'
          }
        }
      ],
      invocationPatterns: Array.from({ length: 24 }, (_, i) => ({
        timestamp: `${i}:00`,
        invocations: Math.floor(Math.random() * 1000)
      })),
      metricHistory,
      recommendations
    };
  }

  // Advanced analytics method
  async getAdvancedAnalytics(timeRange: string): Promise<any> {
    const functions = Array.from(this.lambdaFunctions.values());
    const now = new Date();
    const daysBack = timeRange === '7d' ? 7 : timeRange === '90d' ? 90 : 30;

    // Generate forecast data
    const capacityForecast = [];
    for (let i = 0; i < 30; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() + i);
      capacityForecast.push({
        date: date.toISOString().split('T')[0],
        predicted: Math.floor(Math.random() * 40) + 60 + i * 0.5,
        confidence: Math.floor(Math.random() * 20) + 80,
        trend: i < 10 ? 'up' : i < 20 ? 'stable' : 'down'
      });
    }

    // Cost optimization data
    const costOptimization = {
      currentMonthlyCost: Math.floor(Math.random() * 50000) + 25000,
      potentialSavings: Math.floor(Math.random() * 15000) + 5000,
      optimizationOpportunities: {
        rightSizing: Math.floor(Math.random() * 8000) + 2000,
        coldStart: Math.floor(Math.random() * 5000) + 1000,
        runtimeOptimization: Math.floor(Math.random() * 3000) + 500
      }
    };

    // Performance insights
    const performanceInsights = {
      avgDuration: Math.floor(Math.random() * 2000) + 500,
      avgColdStartTime: Math.floor(Math.random() * 1500) + 200,
      errorRate: Math.random() * 3 + 0.5,
      throttleRate: Math.random() * 2 + 0.1,
      concurrencyUtilization: Math.floor(Math.random() * 30) + 60
    };

    // Risk assessment
    const riskAssessment = {
      overallScore: Math.floor(Math.random() * 40) + 60,
      categories: {
        capacity: Math.floor(Math.random() * 30) + 60,
        performance: Math.floor(Math.random() * 30) + 70,
        cost: Math.floor(Math.random() * 20) + 75,
        reliability: Math.floor(Math.random() * 25) + 70
      }
    };

    // Recommendations
    const recommendations = [
      {
        id: '1',
        type: 'performance',
        priority: 'high',
        title: 'Optimize Lambda Memory Configuration',
        description: 'Several functions are over-provisioned for memory, leading to unnecessary costs.',
        impact: 'Reduce cold start times by 35% and save $2,400/month',
        effort: 'easy',
        potentialSavings: 2400
      },
      {
        id: '2',
        type: 'capacity',
        priority: 'high',
        title: 'Implement Auto-scaling for High-Traffic Functions',
        description: 'Functions with >85% utilization need automatic scaling configuration.',
        impact: 'Prevent throttling during peak traffic periods',
        effort: 'moderate'
      },
      {
        id: '3',
        type: 'cost',
        priority: 'medium',
        title: 'Migrate to ARM-based Graviton Processors',
        description: 'Switch compatible functions to ARM architecture for cost savings.',
        impact: 'Up to 20% cost reduction with same performance',
        effort: 'moderate',
        potentialSavings: 1800
      },
      {
        id: '4',
        type: 'reliability',
        priority: 'medium',
        title: 'Add Dead Letter Queues to Critical Functions',
        description: 'Implement DLQs for functions with high error rates to improve reliability.',
        impact: 'Improve error handling and message durability',
        effort: 'easy'
      },
      {
        id: '5',
        type: 'performance',
        priority: 'low',
        title: 'Optimize Runtime Dependencies',
        description: 'Remove unused dependencies and optimize package sizes.',
        impact: 'Reduce deployment package sizes by 30-40%',
        effort: 'complex'
      }
    ];

    // Trend analysis
    const trends = {
      invocations: this.generateTrendData(daysBack, 50000, 150000),
      duration: this.generateTrendData(daysBack, 800, 1200),
      errors: this.generateTrendData(daysBack, 50, 200),
      costs: this.generateTrendData(daysBack, 800, 1200)
    };

    // Resource utilization
    const resourceUtilization = functions.slice(0, 15).map((fn, index) => ({
      functionName: fn.name,
      memoryUtilization: Math.floor(Math.random() * 40) + 40,
      cpuUtilization: Math.floor(Math.random() * 50) + 30,
      efficiency: Math.floor(Math.random() * 40) + 60,
      runtime: fn.runtime || 'Node.js 18.x'
    }));

    return {
      capacityForecast,
      costOptimization,
      performanceInsights,
      riskAssessment,
      recommendations,
      trends,
      resourceUtilization
    };
  }

  private generateTrendData(days: number, min: number, max: number) {
    const data = [];
    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      data.push({
        date: date.toISOString().split('T')[0],
        value: Math.floor(Math.random() * (max - min)) + min
      });
    }
    return data;
  }
}

export const storage = new MemStorage();
