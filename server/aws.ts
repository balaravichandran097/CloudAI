import {
  CloudWatchClient,
  GetMetricDataCommand,
} from "@aws-sdk/client-cloudwatch";
import {
  LambdaClient,
  ListFunctionsCommand,
  GetFunctionCommand,
} from "@aws-sdk/client-lambda";

// Configure AWS clients with credentials from environment variables
const region = process.env.AWS_REGION || "us-east-1";
console.log(`Using AWS region: ${region}`);

// Use the web-user credentials from environment variables
const credentials = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
};

// Create AWS clients with environment credentials
const cloudWatchClient = new CloudWatchClient({
  region,
  credentials,
});

const lambdaClient = new LambdaClient({
  region,
  credentials,
});

export interface LambdaMetric {
  functionName: string;
  invocations: number;
  errors: number;
  throttles: number;
  duration: number;
  concurrentExecutions: number;
  memoryUsed: number;
  maxMemoryUsed: number;
}

export async function listLambdaFunctions() {
  try {
    const command = new ListFunctionsCommand({});
    const response = await lambdaClient.send(command);
    return response.Functions || [];
  } catch (error) {
    console.error("Error listing Lambda functions:", error);
    throw error;
  }
}

export async function getLambdaFunction(functionName: string) {
  try {
    const command = new GetFunctionCommand({ FunctionName: functionName });
    return await lambdaClient.send(command);
  } catch (error) {
    console.error(`Error getting Lambda function ${functionName}:`, error);
    throw error;
  }
}

export async function getLambdaMetrics(
  functionName: string,
  startTime: Date,
  endTime: Date,
): Promise<LambdaMetric> {
  try {
    const command = new GetMetricDataCommand({
      StartTime: startTime,
      EndTime: endTime,
      MetricDataQueries: [
        {
          Id: "invocations",
          MetricStat: {
            Metric: {
              Namespace: "AWS/Lambda",
              MetricName: "Invocations",
              Dimensions: [{ Name: "FunctionName", Value: functionName }],
            },
            Period: 3600,
            Stat: "Sum",
          },
        },
        {
          Id: "errors",
          MetricStat: {
            Metric: {
              Namespace: "AWS/Lambda",
              MetricName: "Errors",
              Dimensions: [{ Name: "FunctionName", Value: functionName }],
            },
            Period: 3600,
            Stat: "Sum",
          },
        },
        {
          Id: "throttles",
          MetricStat: {
            Metric: {
              Namespace: "AWS/Lambda",
              MetricName: "Throttles",
              Dimensions: [{ Name: "FunctionName", Value: functionName }],
            },
            Period: 3600,
            Stat: "Sum",
          },
        },
        {
          Id: "duration",
          MetricStat: {
            Metric: {
              Namespace: "AWS/Lambda",
              MetricName: "Duration",
              Dimensions: [{ Name: "FunctionName", Value: functionName }],
            },
            Period: 3600,
            Stat: "Average",
          },
        },
        {
          Id: "concurrentExecutions",
          MetricStat: {
            Metric: {
              Namespace: "AWS/Lambda",
              MetricName: "ConcurrentExecutions",
              Dimensions: [{ Name: "FunctionName", Value: functionName }],
            },
            Period: 3600,
            Stat: "Maximum",
          },
        },
      ],
    });

    const result = await cloudWatchClient.send(command);

    // Process the returned metrics
    const metrics: LambdaMetric = {
      functionName,
      invocations: getMetricSum(result.MetricDataResults, "invocations"),
      errors: getMetricSum(result.MetricDataResults, "errors"),
      throttles: getMetricSum(result.MetricDataResults, "throttles"),
      duration: getMetricAverage(result.MetricDataResults, "duration"),
      concurrentExecutions: getMetricMax(
        result.MetricDataResults,
        "concurrentExecutions",
      ),
      memoryUsed: 0, // This would require custom metrics
      maxMemoryUsed: 0, // This would require custom metrics
    };

    return metrics;
  } catch (error) {
    console.error(
      `Error getting metrics for Lambda function ${functionName}:`,
      error,
    );
    throw error;
  }
}

// Helper functions to extract values from CloudWatch response
function getMetricSum(metricResults: any[] | undefined, id: string): number {
  if (!metricResults) return 0;
  const metric = metricResults.find((m) => m.Id === id);
  if (!metric || !metric.Values || metric.Values.length === 0) return 0;
  return metric.Values.reduce((sum: number, val: number) => sum + val, 0);
}

function getMetricAverage(
  metricResults: any[] | undefined,
  id: string,
): number {
  if (!metricResults) return 0;
  const metric = metricResults.find((m) => m.Id === id);
  if (!metric || !metric.Values || metric.Values.length === 0) return 0;
  const sum = metric.Values.reduce((acc: number, val: number) => acc + val, 0);
  return sum / metric.Values.length;
}

function getMetricMax(metricResults: any[] | undefined, id: string): number {
  if (!metricResults) return 0;
  const metric = metricResults.find((m) => m.Id === id);
  if (!metric || !metric.Values || metric.Values.length === 0) return 0;
  return Math.max(...metric.Values);
}

export async function calculateMaxInvocationCapacity(
  functionName: string,
): Promise<number> {
  try {
    // Get function configuration
    const functionData = await getLambdaFunction(functionName);
    const concurrencyLimit =
      functionData.Concurrency?.ReservedConcurrentExecutions || 1000; // Default AWS account limit

    // Get average execution duration
    const endTime = new Date();
    const startTime = new Date();
    startTime.setDate(startTime.getDate() - 7); // Look at last 7 days

    const metrics = await getLambdaMetrics(functionName, startTime, endTime);

    // Average duration in milliseconds
    const avgDurationMs = metrics.duration;

    // Calculate theoretical max invocations per minute
    // Formula: (concurrencyLimit * 60000) / avgDurationMs
    // This represents how many invocations can run in a minute based on concurrency and execution time
    let maxInvocationsPerMinute = 0;

    if (avgDurationMs > 0) {
      maxInvocationsPerMinute = Math.floor(
        (concurrencyLimit * 60000) / avgDurationMs,
      );
    } else {
      // If no duration data, use a conservative estimate
      maxInvocationsPerMinute = concurrencyLimit * 30; // Assume 2 seconds per execution
    }

    return maxInvocationsPerMinute;
  } catch (error) {
    console.error(
      `Error calculating max invocation capacity for ${functionName}:`,
      error,
    );
    throw error;
  }
}

// Get event sources for a Lambda function
export async function getLambdaEventSources(
  functionName: string,
): Promise<string[]> {
  // This would require checking various services that can trigger Lambda
  // For a real implementation, we'd need to check API Gateway, SQS, S3, etc.
  // For now, returning a placeholder that would be replaced with actual implementation
  return ["API Gateway"];
}

// Function to analyze metrics and determine if a function is at risk of throttling
export function analyzeCapacityRisk(
  metrics: LambdaMetric,
  maxCapacity: number,
): "Healthy" | "Moderate" | "At Risk" {
  // If we're close to the max capacity, consider it at risk
  const utilizationPercentage = (metrics.invocations / maxCapacity) * 100;

  if (utilizationPercentage > 80) {
    return "At Risk";
  } else if (utilizationPercentage > 60) {
    return "Moderate";
  } else {
    return "Healthy";
  }
}
