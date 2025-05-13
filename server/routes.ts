import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import {
  listLambdaFunctions,
  getLambdaFunction,
  getLambdaMetrics,
  calculateMaxInvocationCapacity,
  getLambdaEventSources,
  analyzeCapacityRisk
} from "./aws";
import { lambdaAnalyticsResponseSchema, lambdaDetailResponseSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // API prefix for all routes
  const apiPrefix = "/api";
  
  // Get Lambda analytics data
  app.get(`${apiPrefix}/lambda/analytics`, async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const filters: Record<string, any> = {};
      
      // Extract filters
      if (req.query.name) filters.name = req.query.name;
      if (req.query.region) filters.region = req.query.region;
      if (req.query.status) filters.status = req.query.status;
      if (req.query.eventSource) filters.eventSource = req.query.eventSource;
      
      const timeRange = req.query.timeRange as string || 'last24hours';
      
      const analyticsData = await storage.getLambdaAnalytics(page, limit, filters, timeRange);
      
      // Validate response against schema
      const validatedData = lambdaAnalyticsResponseSchema.parse(analyticsData);
      
      res.json(validatedData);
    } catch (error) {
      console.error("Error fetching Lambda analytics:", error);
      res.status(500).json({ error: "Failed to retrieve Lambda analytics data" });
    }
  });
  
  // Get Lambda function detail
  app.get(`${apiPrefix}/lambda/functions/:id`, async (req: Request, res: Response) => {
    try {
      const functionId = parseInt(req.params.id);
      
      if (isNaN(functionId)) {
        return res.status(400).json({ error: "Invalid function ID" });
      }
      
      const functionDetail = await storage.getLambdaDetail(functionId);
      
      if (!functionDetail) {
        return res.status(404).json({ error: "Lambda function not found" });
      }
      
      // Validate response against schema
      const validatedData = lambdaDetailResponseSchema.parse(functionDetail);
      
      res.json(validatedData);
    } catch (error) {
      console.error("Error fetching Lambda function detail:", error);
      res.status(500).json({ error: "Failed to retrieve Lambda function detail" });
    }
  });
  
  // Refresh Lambda functions from AWS
  app.post(`${apiPrefix}/lambda/refresh`, async (req: Request, res: Response) => {
    try {
      // This would be implemented to fetch fresh data from AWS
      // For simulation purposes, we'll return success without actually refreshing
      
      res.json({ message: "Lambda functions refreshed successfully" });
    } catch (error) {
      console.error("Error refreshing Lambda functions:", error);
      res.status(500).json({ error: "Failed to refresh Lambda functions" });
    }
  });
  
  // Simulate data for demo purposes
  app.post(`${apiPrefix}/lambda/simulate`, async (req: Request, res: Response) => {
    try {
      // Create sample Lambda functions and metrics
      await createSampleData();
      
      res.json({ message: "Sample data created successfully" });
    } catch (error) {
      console.error("Error creating sample data:", error);
      res.status(500).json({ error: "Failed to create sample data" });
    }
  });
  
  const httpServer = createServer(app);
  
  return httpServer;
}

// Helper function to create sample data for demo purposes
async function createSampleData() {
  // Sample Lambda functions
  const sampleFunctions = [
    {
      name: "api-gateway-processor",
      arn: "arn:aws:lambda:us-east-1:123456789012:function:api-gateway-processor",
      runtime: "Node.js 14.x",
      region: "us-east-1",
      memorySize: 128,
      timeout: 30,
      lastUpdated: new Date(),
      eventSources: ["API Gateway", "EventBridge"],
      maxCapacity: 5000,
      currentUtilization: 88,
      status: "At Risk"
    },
    {
      name: "sqs-order-processor",
      arn: "arn:aws:lambda:us-east-1:123456789012:function:sqs-order-processor",
      runtime: "Python 3.9",
      region: "us-east-1",
      memorySize: 256,
      timeout: 60,
      lastUpdated: new Date(),
      eventSources: ["SQS"],
      maxCapacity: 3600,
      currentUtilization: 65,
      status: "Moderate"
    },
    {
      name: "s3-image-resizer",
      arn: "arn:aws:lambda:us-west-2:123456789012:function:s3-image-resizer",
      runtime: "Node.js 16.x",
      region: "us-west-2",
      memorySize: 1024,
      timeout: 300,
      lastUpdated: new Date(),
      eventSources: ["S3"],
      maxCapacity: 2500,
      currentUtilization: 32,
      status: "Healthy"
    },
    {
      name: "dynamodb-stream-handler",
      arn: "arn:aws:lambda:us-east-1:123456789012:function:dynamodb-stream-handler",
      runtime: "Java 11",
      region: "us-east-1",
      memorySize: 512,
      timeout: 60,
      lastUpdated: new Date(),
      eventSources: ["DynamoDB"],
      maxCapacity: 1800,
      currentUtilization: 94,
      status: "At Risk"
    },
    {
      name: "scheduled-backups",
      arn: "arn:aws:lambda:us-east-2:123456789012:function:scheduled-backups",
      runtime: "Python 3.8",
      region: "us-east-2",
      memorySize: 128,
      timeout: 300,
      lastUpdated: new Date(),
      eventSources: ["CloudWatch Events"],
      maxCapacity: 60,
      currentUtilization: 15,
      status: "Healthy"
    }
  ];
  
  // Create the sample functions in storage
  for (const fn of sampleFunctions) {
    await storage.createLambdaFunction(fn);
  }
  
  // Create some sample metrics for each function
  const now = new Date();
  
  for (let i = 1; i <= sampleFunctions.length; i++) {
    for (let j = 0; j < 24; j++) {
      const timestamp = new Date(now);
      timestamp.setHours(now.getHours() - j);
      
      await storage.createLambdaMetric({
        functionId: i,
        timestamp,
        invocations: Math.floor(Math.random() * 1000),
        errors: Math.floor(Math.random() * 10),
        throttles: Math.floor(Math.random() * 5),
        duration: Math.floor(Math.random() * 1000),
        concurrentExecutions: Math.floor(Math.random() * 100),
        memoryUsed: Math.floor(Math.random() * 512)
      });
    }
  }
}
