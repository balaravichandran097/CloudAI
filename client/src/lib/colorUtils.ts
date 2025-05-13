// Color utilities for consistent styling across the application

// Get utilization color based on percentage
export function getUtilizationColor(percentage: number): string {
  if (percentage > 80) {
    return 'bg-red-600'; // At risk
  } else if (percentage > 60) {
    return 'bg-yellow-500'; // Moderate
  } else {
    return 'bg-green-600'; // Healthy
  }
}

// Get status badge styling
export function getStatusBadgeClasses(status: string): string {
  switch (status) {
    case 'Healthy':
      return 'bg-green-100 text-green-800';
    case 'Moderate':
      return 'bg-yellow-100 text-yellow-800';
    case 'At Risk':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

// Get event source badge styling
export function getEventSourceBadgeClasses(source: string): string {
  switch (source) {
    case 'API Gateway':
      return 'bg-blue-100 text-blue-800';
    case 'SQS':
      return 'bg-green-100 text-green-800';
    case 'S3':
      return 'bg-orange-100 text-orange-800';
    case 'DynamoDB':
      return 'bg-yellow-100 text-yellow-800';
    case 'CloudWatch Events':
    case 'EventBridge':
      return 'bg-purple-100 text-purple-800';
    case 'Kinesis':
      return 'bg-indigo-100 text-indigo-800';
    case 'SNS':
      return 'bg-pink-100 text-pink-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

// Get change percentage styling with arrow
export function getChangePercentClasses(percentage: number): string {
  if (percentage > 0) {
    return 'text-green-600';
  } else if (percentage < 0) {
    return 'text-red-600';
  } else {
    return 'text-gray-600';
  }
}

// Get change percentage icon
export function getChangePercentIcon(percentage: number): string {
  if (percentage > 0) {
    return 'fa-arrow-up';
  } else if (percentage < 0) {
    return 'fa-arrow-down';
  } else {
    return 'fa-minus';
  }
}

// Get recommendation styling
export function getRecommendationClasses(type: string): string {
  switch (type) {
    case 'warning':
      return 'bg-yellow-50 border-yellow-400';
    case 'critical':
      return 'bg-red-50 border-red-400';
    case 'info':
    default:
      return 'bg-blue-50 border-blue-400';
  }
}

// Get recommendation title color
export function getRecommendationTitleColor(type: string): string {
  switch (type) {
    case 'warning':
      return 'text-yellow-800';
    case 'critical':
      return 'text-red-800';
    case 'info':
    default:
      return 'text-blue-800';
  }
}

// Get recommendation text color
export function getRecommendationTextColor(type: string): string {
  switch (type) {
    case 'warning':
      return 'text-yellow-700';
    case 'critical':
      return 'text-red-700';
    case 'info':
    default:
      return 'text-blue-700';
  }
}

// Get recommendation button styling
export function getRecommendationButtonClasses(type: string): string {
  switch (type) {
    case 'warning':
      return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200';
    case 'critical':
      return 'bg-red-100 text-red-800 hover:bg-red-200';
    case 'info':
    default:
      return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
  }
}

// Format large numbers for display (e.g., 1,284 or 68.2M)
export function formatLargeNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  } else if (num >= 1000) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  } else {
    return num.toString();
  }
}
