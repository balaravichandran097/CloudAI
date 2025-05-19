import { pgTable, text, serial, integer, boolean, json, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User table (kept from original schema)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// New tables for AWS Lambda analysis

export const lambdaFunctions = pgTable("lambda_functions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  arn: text("arn").notNull().unique(),
  runtime: text("runtime"),
  region: text("region").notNull(),
  memorySize: integer("memory_size"),
  timeout: integer("timeout"),
  lastUpdated: timestamp("last_updated"),
  eventSources: json("event_sources").$type<string[]>(),
  maxCapacity: integer("max_capacity"),
  currentUtilization: integer("current_utilization"),
  status: text("status").notNull().default("unknown"),
});

export const lambdaFunctionSchema = createInsertSchema(lambdaFunctions).omit({
  id: true,
});

export type InsertLambdaFunction = z.infer<typeof lambdaFunctionSchema>;
export type LambdaFunction = typeof lambdaFunctions.$inferSelect;

export const lambdaMetrics = pgTable("lambda_metrics", {
  id: serial("id").primaryKey(),
  functionId: integer("function_id").notNull(),
  timestamp: timestamp("timestamp").notNull(),
  invocations: integer("invocations"),
  errors: integer("errors"),
  throttles: integer("throttles"),
  duration: integer("duration"),
  concurrentExecutions: integer("concurrent_executions"),
  memoryUsed: integer("memory_used"),
});

export const lambdaMetricsSchema = createInsertSchema(lambdaMetrics).omit({
  id: true,
});

export type InsertLambdaMetric = z.infer<typeof lambdaMetricsSchema>;
export type LambdaMetric = typeof lambdaMetrics.$inferSelect;

// API types for AWS responses that don't need persistence
export const LambdaEventSourceTypes = z.enum([
  "API Gateway",
  "SQS",
  "S3",
  "DynamoDB",
  "CloudWatch Events",
  "EventBridge",
  "Kinesis",
  "SNS",
  "MSK",
  "RDS",
  "Other"
]);

export type LambdaEventSourceType = z.infer<typeof LambdaEventSourceTypes>;

export const LambdaStatusTypes = z.enum([
  "Healthy",
  "Moderate",
  "At Risk"
]);

export type LambdaStatusType = z.infer<typeof LambdaStatusTypes>;

export const LambdaRegionTypes = z.enum([
  "us-east-1",
  "us-east-2",
  "us-west-1",
  "us-west-2",
  "af-south-1", 
  "ap-east-1",
  "ap-south-1",
  "ap-northeast-1",
  "ap-northeast-2",
  "ap-southeast-1",
  "ap-southeast-2",
  "ca-central-1",
  "eu-central-1",
  "eu-west-1",
  "eu-west-2",
  "eu-west-3",
  "eu-south-1",
  "eu-north-1",
  "me-south-1",
  "sa-east-1"
]);

export type LambdaRegionType = z.infer<typeof LambdaRegionTypes>;

export const lambdaAnalyticsResponseSchema = z.object({
  totalFunctions: z.number(),
  atRiskFunctions: z.number(),
  avgConcurrentExecutions: z.number(),
  totalMonthlyInvocations: z.number(),
  utilizationPercentChange: z.number(),
  atRiskPercentChange: z.number(),
  concurrentExecutionsPercentChange: z.number(),
  totalInvocationsPercentChange: z.number(),
  capacityUtilization: z.array(z.object({
    date: z.string(),
    value: z.number(),
    status: z.string()
  })),
  functions: z.array(z.object({
    id: z.number().optional(),
    name: z.string(),
    runtime: z.string(),
    region: z.string(),
    eventSources: z.array(z.string()),
    maxCapacity: z.number(),
    maxCapacityUnit: z.string(),
    capacityInfo: z.string().optional(),
    utilization: z.number(),
    status: z.string()
  })),
  paginationInfo: z.object({
    totalItems: z.number(),
    currentPage: z.number(),
    totalPages: z.number(),
    itemsPerPage: z.number()
  })
});

export type LambdaAnalyticsResponse = z.infer<typeof lambdaAnalyticsResponseSchema>;

export const lambdaDetailResponseSchema = z.object({
  id: z.number().optional(),
  name: z.string(),
  arn: z.string().optional(),
  runtime: z.string(),
  region: z.string(),
  memorySize: z.number().optional(),
  timeout: z.number().optional(),
  maxCapacity: z.number(),
  maxCapacityUnit: z.string(),
  capacityInfo: z.string(),
  currentUtilization: z.number(),
  peakUtilization: z.number().optional(),
  avgDuration: z.number(),
  p95Duration: z.number().optional(),
  coldStartPercentage: z.number().optional(),
  avgColdStartDuration: z.number().optional(),
  errorRate: z.number().optional(),
  throttleRate: z.number().optional(),
  costPerMonth: z.number().optional(),
  estimatedOptimalMemory: z.number().optional(),
  estimatedOptimalTimeout: z.number().optional(),
  memoryUtilization: z.number().optional(),
  eventSources: z.array(z.object({
    type: z.string(),
    description: z.string().optional(),
    status: z.string(),
    details: z.record(z.string(), z.string()).optional(),
    warning: z.string().optional()
  })),
  invocationPatterns: z.array(z.object({
    timestamp: z.string(),
    invocations: z.number()
  })),
  metricHistory: z.array(z.object({
    metricName: z.string(),
    timestamps: z.array(z.string()),
    values: z.array(z.number())
  })).optional(),
  recommendations: z.array(z.object({
    type: z.string(),
    title: z.string(),
    description: z.string(),
    impact: z.object({
      performance: z.number(),
      cost: z.number(),
      reliability: z.number()
    }).optional(),
    estimatedSavings: z.number().optional(),
    actionButton: z.string().optional()
  }))
});

export type LambdaDetailResponse = z.infer<typeof lambdaDetailResponseSchema>;
