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
      if (filters.region) {
        functions = functions.filter(fn => fn.region === filters.region);
      }
      if (filters.status) {
        functions = functions.filter(fn => fn.status === filters.status);
      }
      if (filters.eventSource) {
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
    const newFunction: LambdaFunction = { ...lambdaFunction, id };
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
    const newMetric: LambdaMetric = { ...metric, id };
    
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
    
    // In a real implementation, this would be based on actual metrics and event source configurations
    return {
      id: fn.id,
      name: fn.name,
      arn: fn.arn,
      runtime: fn.runtime || 'Unknown',
      region: fn.region,
      maxCapacity: fn.maxCapacity || 0,
      maxCapacityUnit: '/min',
      capacityInfo: 'Based on concurrency',
      currentUtilization: fn.currentUtilization || 0,
      peakUtilization: 98,
      avgDuration: 245,
      p95Duration: 420,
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
          warning: 'API Gateway throttling detected during peak hours'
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
      recommendations: [
        {
          type: 'warning',
          title: 'Increase concurrency limit',
          description: 'Current utilization is consistently above 80%, which could lead to throttling during peak times.',
          actionButton: 'Apply Recommendation'
        },
        {
          type: 'info',
          title: 'Enable provisioned concurrency',
          description: 'Reduce cold starts and ensure consistent performance with provisioned concurrency.',
          actionButton: 'Learn More'
        }
      ]
    };
  }
}

export const storage = new MemStorage();
