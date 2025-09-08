import { apiRequest } from "./queryClient";
import { LambdaAnalyticsResponse, LambdaDetail } from "../types";

// Fetch Lambda analytics data
export async function fetchLambdaAnalytics(filters: {
  search?: string;
  region?: string;
  status?: string;
  eventSource?: string;
  timeRange?: string;
  page: number;
  limit: number;
}): Promise<LambdaAnalyticsResponse> {
  const queryParams = new URLSearchParams();
  
  if (filters.search) queryParams.append('name', filters.search);
  if (filters.region && filters.region !== 'all') queryParams.append('region', filters.region);
  if (filters.status && filters.status !== 'all') queryParams.append('status', filters.status);
  if (filters.eventSource && filters.eventSource !== 'all') queryParams.append('eventSource', filters.eventSource);
  if (filters.timeRange) queryParams.append('timeRange', filters.timeRange);
  queryParams.append('page', filters.page.toString());
  queryParams.append('limit', filters.limit.toString());
  
  const response = await apiRequest('GET', `/api/lambda/analytics?${queryParams.toString()}`);
  return await response.json();
}

// Fetch Lambda function detail
export async function fetchLambdaDetail(functionId: number): Promise<LambdaDetail> {
  const response = await apiRequest('GET', `/api/lambda/functions/${functionId}`);
  return await response.json();
}

// Refresh Lambda functions data
export async function refreshLambdaData(): Promise<{ message: string }> {
  const response = await apiRequest('POST', '/api/lambda/refresh');
  return await response.json();
}

// Initialize sample data (for demo purposes)
export async function initializeSampleData(): Promise<{ message: string }> {
  const response = await apiRequest('POST', '/api/lambda/simulate');
  return await response.json();
}

// AWS Lambda regions
export const AWS_REGIONS = [
  { value: 'all', label: 'All Regions' },
  { value: 'us-east-1', label: 'US East (N. Virginia)' },
  { value: 'us-east-2', label: 'US East (Ohio)' },
  { value: 'us-west-1', label: 'US West (N. California)' },
  { value: 'us-west-2', label: 'US West (Oregon)' },
  { value: 'ap-south-1', label: 'Asia Pacific (Mumbai)' },
  { value: 'ap-northeast-1', label: 'Asia Pacific (Tokyo)' },
  { value: 'ap-northeast-2', label: 'Asia Pacific (Seoul)' },
  { value: 'ap-southeast-1', label: 'Asia Pacific (Singapore)' },
  { value: 'ap-southeast-2', label: 'Asia Pacific (Sydney)' },
  { value: 'ca-central-1', label: 'Canada (Central)' },
  { value: 'eu-central-1', label: 'Europe (Frankfurt)' },
  { value: 'eu-west-1', label: 'Europe (Ireland)' },
  { value: 'eu-west-2', label: 'Europe (London)' },
  { value: 'eu-west-3', label: 'Europe (Paris)' },
  { value: 'sa-east-1', label: 'South America (São Paulo)' }
];

// Event source types
export const EVENT_SOURCE_TYPES = [
  { value: 'all', label: 'All Event Sources' },
  { value: 'API Gateway', label: 'API Gateway' },
  { value: 'SQS', label: 'SQS' },
  { value: 'S3', label: 'S3' },
  { value: 'DynamoDB', label: 'DynamoDB' },
  { value: 'CloudWatch Events', label: 'CloudWatch Events' },
  { value: 'EventBridge', label: 'EventBridge' },
  { value: 'Kinesis', label: 'Kinesis' },
  { value: 'SNS', label: 'SNS' }
];

// Capacity status types
export const CAPACITY_STATUS_TYPES = [
  { value: 'all', label: 'All Status' },
  { value: 'Healthy', label: 'Healthy' },
  { value: 'Moderate', label: 'Moderate' },
  { value: 'At Risk', label: 'At Risk' }
];

// Time range options
export const TIME_RANGE_OPTIONS = [
  { value: 'last24hours', label: 'Last 24 hours' },
  { value: 'last7days', label: 'Last 7 days' },
  { value: 'last30days', label: 'Last 30 days' },
  { value: 'custom', label: 'Custom range' }
];
