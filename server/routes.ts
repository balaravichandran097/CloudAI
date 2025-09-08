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
  // Advanced analytics endpoint  
  app.get(`${apiPrefix}/lambda/advanced-analytics`, async (req: Request, res: Response) => {
    try {
      const timeRange = req.query.timeRange as string || '30d';
      const analyticsData = await storage.getAdvancedAnalytics(timeRange);
      res.json(analyticsData);
    } catch (error) {
      console.error("Error fetching advanced analytics:", error);
      res.status(500).json({ error: "Failed to retrieve advanced analytics data" });
    }
  });

  app.post(`${apiPrefix}/lambda/refresh`, async (req: Request, res: Response) => {
    try {
      // Fetch actual Lambda functions from AWS
      console.log("Fetching real Lambda functions from AWS...");
      const awsFunctions = await listLambdaFunctions();
      console.log(`Found ${awsFunctions.length} Lambda functions in AWS`);
      
      // Process and store each function
      let count = 0;
      for (const fn of awsFunctions) {
        try {
          if (!fn.FunctionName) continue;
          
          // Get function details and metrics
          console.log(`Processing function: ${fn.FunctionName}`);
          const endTime = new Date();
          const startTime = new Date(endTime);
          startTime.setDate(startTime.getDate() - 7); // Get 7 days of metrics
          
          // Get metrics for the function
          const metrics = await getLambdaMetrics(fn.FunctionName, startTime, endTime);
          
          // Calculate max invocation capacity
          const maxCapacity = await calculateMaxInvocationCapacity(fn.FunctionName);
          
          // Get event sources
          const eventSources = await getLambdaEventSources(fn.FunctionName);
          
          // Analyze capacity risk
          const status = analyzeCapacityRisk(metrics, maxCapacity);
          
          // Calculate utilization as percentage of max capacity
          const utilization = metrics.invocations > 0 ? 
            Math.min(100, Math.round((metrics.invocations / maxCapacity) * 100)) : 0;
          
          // Store function in database
          const existingFunction = await storage.getLambdaFunctionByName(fn.FunctionName);
          
          if (existingFunction) {
            // Update existing function
            await storage.updateLambdaFunction(existingFunction.id, {
              runtime: fn.Runtime || "Unknown",
              region: fn.FunctionArn?.split(':')[3] || process.env.AWS_REGION || "us-east-1",
              memorySize: fn.MemorySize || null,
              timeout: fn.Timeout || null,
              lastUpdated: new Date(),
              eventSources: eventSources,
              maxCapacity: maxCapacity,
              currentUtilization: utilization,
              status: status
            });
            
            // Add metric
            await storage.createLambdaMetric({
              functionId: existingFunction.id,
              timestamp: new Date(),
              invocations: metrics.invocations,
              errors: metrics.errors,
              throttles: metrics.throttles,
              duration: metrics.duration,
              concurrentExecutions: metrics.concurrentExecutions,
              memoryUsed: metrics.memoryUsed
            });
            
          } else {
            // Create new function
            const newFunction = await storage.createLambdaFunction({
              name: fn.FunctionName,
              arn: fn.FunctionArn || `arn:aws:lambda:${process.env.AWS_REGION}:${fn.FunctionName}`,
              runtime: fn.Runtime || "Unknown",
              region: fn.FunctionArn?.split(':')[3] || process.env.AWS_REGION || "us-east-1",
              memorySize: fn.MemorySize || null,
              timeout: fn.Timeout || null,
              lastUpdated: new Date(),
              eventSources: eventSources,
              maxCapacity: maxCapacity,
              currentUtilization: utilization,
              status: status
            });
            
            // Add metric
            await storage.createLambdaMetric({
              functionId: newFunction.id,
              timestamp: new Date(),
              invocations: metrics.invocations,
              errors: metrics.errors,
              throttles: metrics.throttles,
              duration: metrics.duration,
              concurrentExecutions: metrics.concurrentExecutions,
              memoryUsed: metrics.memoryUsed
            });
          }
          
          count++;
        } catch (fnError) {
          console.error(`Error processing function ${fn.FunctionName}:`, fnError);
          // Continue with next function
        }
      }
      
      res.json({ 
        message: "Lambda functions refreshed successfully", 
        count: count,
        total: awsFunctions.length 
      });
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
  // Sample Lambda functions with comprehensive demo data
  const sampleFunctions = [
    {
      name: "api-gateway-auth-handler",
      arn: "arn:aws:lambda:us-east-1:123456789012:function:api-gateway-auth-handler",
      runtime: "Node.js 18.x",
      region: "us-east-1",
      memorySize: 256,
      timeout: 30,
      lastUpdated: new Date(),
      eventSources: ["API Gateway", "ALB"],
      maxCapacity: 8500,
      currentUtilization: 89,
      status: "At Risk"
    },
    {
      name: "sqs-payment-processor",
      arn: "arn:aws:lambda:us-east-1:123456789012:function:sqs-payment-processor",
      runtime: "Python 3.11",
      region: "us-east-1",
      memorySize: 512,
      timeout: 60,
      lastUpdated: new Date(),
      eventSources: ["SQS", "SNS"],
      maxCapacity: 4200,
      currentUtilization: 73,
      status: "Moderate"
    },
    {
      name: "s3-document-processor",
      arn: "arn:aws:lambda:us-west-2:123456789012:function:s3-document-processor",
      runtime: "Node.js 18.x",
      region: "us-west-2",
      memorySize: 1024,
      timeout: 900,
      lastUpdated: new Date(),
      eventSources: ["S3"],
      maxCapacity: 1800,
      currentUtilization: 42,
      status: "Healthy"
    },
    {
      name: "dynamodb-analytics-aggregator",
      arn: "arn:aws:lambda:us-east-1:123456789012:function:dynamodb-analytics-aggregator",
      runtime: "Java 17",
      region: "us-east-1",
      memorySize: 1024,
      timeout: 120,
      lastUpdated: new Date(),
      eventSources: ["DynamoDB", "Kinesis"],
      maxCapacity: 2400,
      currentUtilization: 95,
      status: "At Risk"
    },
    {
      name: "scheduled-report-generator",
      arn: "arn:aws:lambda:us-east-2:123456789012:function:scheduled-report-generator",
      runtime: "Python 3.10",
      region: "us-east-2",
      memorySize: 512,
      timeout: 300,
      lastUpdated: new Date(),
      eventSources: ["EventBridge"],
      maxCapacity: 120,
      currentUtilization: 25,
      status: "Healthy"
    },
    {
      name: "webhook-notification-handler",
      arn: "arn:aws:lambda:eu-west-1:123456789012:function:webhook-notification-handler",
      runtime: "Node.js 16.x",
      region: "eu-west-1",
      memorySize: 256,
      timeout: 45,
      lastUpdated: new Date(),
      eventSources: ["API Gateway", "SNS"],
      maxCapacity: 6000,
      currentUtilization: 56,
      status: "Moderate"
    },
    {
      name: "kinesis-data-transformer",
      arn: "arn:aws:lambda:us-west-1:123456789012:function:kinesis-data-transformer",
      runtime: "Python 3.9",
      region: "us-west-1",
      memorySize: 768,
      timeout: 180,
      lastUpdated: new Date(),
      eventSources: ["Kinesis", "MSK"],
      maxCapacity: 3600,
      currentUtilization: 67,
      status: "Moderate"
    },
    {
      name: "rds-backup-orchestrator",
      arn: "arn:aws:lambda:us-east-1:123456789012:function:rds-backup-orchestrator",
      runtime: "Go 1.x",
      region: "us-east-1",
      memorySize: 512,
      timeout: 600,
      lastUpdated: new Date(),
      eventSources: ["EventBridge", "RDS"],
      maxCapacity: 180,
      currentUtilization: 12,
      status: "Healthy"
    },
    {
      name: "cognito-user-migration",
      arn: "arn:aws:lambda:us-east-1:123456789012:function:cognito-user-migration",
      runtime: "Node.js 18.x",
      region: "us-east-1",
      memorySize: 256,
      timeout: 30,
      lastUpdated: new Date(),
      eventSources: ["API Gateway"],
      maxCapacity: 1000,
      currentUtilization: 23,
      status: "Healthy"
    },
    {
      name: "iot-device-telemetry-processor",
      arn: "arn:aws:lambda:ap-southeast-1:123456789012:function:iot-device-telemetry-processor",
      runtime: "Python 3.11",
      region: "ap-southeast-1",
      memorySize: 1024,
      timeout: 60,
      lastUpdated: new Date(),
      eventSources: ["Kinesis", "SNS"],
      maxCapacity: 7200,
      currentUtilization: 84,
      status: "At Risk"
    },
    {
      name: "elasticsearch-log-shipper",
      arn: "arn:aws:lambda:eu-central-1:123456789012:function:elasticsearch-log-shipper",
      runtime: "Node.js 16.x",
      region: "eu-central-1",
      memorySize: 512,
      timeout: 120,
      lastUpdated: new Date(),
      eventSources: ["CloudWatch Events", "S3"],
      maxCapacity: 3000,
      currentUtilization: 38,
      status: "Healthy"
    },
    {
      name: "image-thumbnail-generator",
      arn: "arn:aws:lambda:us-west-2:123456789012:function:image-thumbnail-generator",
      runtime: "Python 3.10",
      region: "us-west-2",
      memorySize: 2048,
      timeout: 300,
      lastUpdated: new Date(),
      eventSources: ["S3"],
      maxCapacity: 900,
      currentUtilization: 52,
      status: "Moderate"
    },
    {
      name: "slack-bot-integration",
      arn: "arn:aws:lambda:us-east-1:123456789012:function:slack-bot-integration",
      runtime: "Node.js 18.x",
      region: "us-east-1",
      memorySize: 256,
      timeout: 30,
      lastUpdated: new Date(),
      eventSources: ["API Gateway"],
      maxCapacity: 2000,
      currentUtilization: 31,
      status: "Healthy"
    },
    {
      name: "aurora-serverless-connector",
      arn: "arn:aws:lambda:us-east-1:123456789012:function:aurora-serverless-connector",
      runtime: "Java 11",
      region: "us-east-1",
      memorySize: 1024,
      timeout: 180,
      lastUpdated: new Date(),
      eventSources: ["API Gateway", "EventBridge"],
      maxCapacity: 1200,
      currentUtilization: 78,
      status: "Moderate"
    },
    {
      name: "cloudfront-edge-redirector",
      arn: "arn:aws:lambda:us-east-1:123456789012:function:cloudfront-edge-redirector",
      runtime: "Node.js 18.x",
      region: "us-east-1",
      memorySize: 128,
      timeout: 5,
      lastUpdated: new Date(),
      eventSources: ["CloudFront"],
      maxCapacity: 50000,
      currentUtilization: 92,
      status: "At Risk"
    }
  ];
  
  // Create the sample functions in storage
  for (const fn of sampleFunctions) {
    await storage.createLambdaFunction(fn);
  }
  
  // Create comprehensive sample metrics for each function
  const now = new Date();
  
  for (let i = 1; i <= sampleFunctions.length; i++) {
    const fn = sampleFunctions[i - 1];
    const memorySize = fn.memorySize || 256;
    
    for (let j = 0; j < 48; j++) { // 48 hours of data
      const timestamp = new Date(now);
      timestamp.setHours(now.getHours() - j);
      
      // Generate realistic metrics based on function type and utilization
      const baseInvocations = fn.currentUtilization > 80 ? 800 : 
                           fn.currentUtilization > 50 ? 400 : 200;
      const invocations = Math.floor(baseInvocations + (Math.random() * 200) - 100);
      
      const errorRate = fn.status === "At Risk" ? 0.05 : 
                       fn.status === "Moderate" ? 0.02 : 0.005;
      const errors = Math.floor(invocations * errorRate + Math.random() * 3);
      
      const throttleRate = fn.currentUtilization > 90 ? 0.02 : 
                          fn.currentUtilization > 80 ? 0.005 : 0.001;
      const throttles = Math.floor(invocations * throttleRate);
      
      await storage.createLambdaMetric({
        functionId: i,
        timestamp,
        invocations: Math.max(0, invocations),
        errors: errors,
        throttles: throttles,
        duration: Math.floor(100 + Math.random() * 500), // 100-600ms duration
        concurrentExecutions: Math.floor(Math.random() * (fn.currentUtilization * 10)),
        memoryUsed: Math.floor(memorySize * (0.3 + Math.random() * 0.4)) // 30-70% memory usage
      });
    }
  }
}
