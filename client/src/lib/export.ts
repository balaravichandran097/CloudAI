// Export functionality for Lambda data and analytics

interface ExportOptions {
  format: 'csv' | 'json';
  filename?: string;
}

// Convert data to CSV format
export function convertToCSV(data: any[], headers: string[]): string {
  const csvHeaders = headers.join(',');
  const csvRows = data.map(row => {
    return headers.map(header => {
      const value = row[header];
      // Handle arrays, objects, and special values
      if (Array.isArray(value)) {
        return `"${value.join('; ')}"`;
      } else if (typeof value === 'object' && value !== null) {
        return `"${JSON.stringify(value)}"`;
      } else if (typeof value === 'string' && value.includes(',')) {
        return `"${value}"`;
      }
      return value || '';
    }).join(',');
  });
  
  return [csvHeaders, ...csvRows].join('\n');
}

// Download data as file
export function downloadData(data: string, filename: string, type: string) {
  const blob = new Blob([data], { type });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

// Export Lambda functions data
export function exportLambdaFunctions(functions: any[], options: ExportOptions = { format: 'csv' }) {
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = options.filename || `lambda-functions-${timestamp}.${options.format}`;

  if (options.format === 'csv') {
    const headers = [
      'name', 'runtime', 'region', 'status', 'utilization', 
      'maxCapacity', 'maxCapacityUnit', 'eventSources'
    ];
    const csvData = convertToCSV(functions, headers);
    downloadData(csvData, filename, 'text/csv');
  } else if (options.format === 'json') {
    const jsonData = JSON.stringify(functions, null, 2);
    downloadData(jsonData, filename, 'application/json');
  }
}

// Export advanced analytics report
export function exportAdvancedAnalytics(analyticsData: any, options: ExportOptions = { format: 'json' }) {
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = options.filename || `lambda-analytics-report-${timestamp}.${options.format}`;

  if (options.format === 'csv') {
    // Create a comprehensive CSV report
    let csvContent = 'AWS Lambda Advanced Analytics Report\n';
    csvContent += `Generated: ${new Date().toISOString()}\n\n`;

    // Cost Optimization Section
    csvContent += 'COST OPTIMIZATION\n';
    csvContent += 'Metric,Value\n';
    csvContent += `Current Monthly Cost,$${analyticsData.costOptimization.currentMonthlyCost.toLocaleString()}\n`;
    csvContent += `Potential Savings,$${analyticsData.costOptimization.potentialSavings.toLocaleString()}\n`;
    csvContent += `Right-sizing Opportunity,$${analyticsData.costOptimization.optimizationOpportunities.rightSizing.toLocaleString()}\n`;
    csvContent += `Cold Start Optimization,$${analyticsData.costOptimization.optimizationOpportunities.coldStart.toLocaleString()}\n`;
    csvContent += `Runtime Optimization,$${analyticsData.costOptimization.optimizationOpportunities.runtimeOptimization.toLocaleString()}\n\n`;

    // Performance Insights Section
    csvContent += 'PERFORMANCE INSIGHTS\n';
    csvContent += 'Metric,Value\n';
    csvContent += `Average Duration,${analyticsData.performanceInsights.avgDuration}ms\n`;
    csvContent += `Average Cold Start Time,${analyticsData.performanceInsights.avgColdStartTime}ms\n`;
    csvContent += `Error Rate,${analyticsData.performanceInsights.errorRate}%\n`;
    csvContent += `Throttle Rate,${analyticsData.performanceInsights.throttleRate}%\n`;
    csvContent += `Concurrency Utilization,${analyticsData.performanceInsights.concurrencyUtilization}%\n\n`;

    // Risk Assessment Section
    csvContent += 'RISK ASSESSMENT\n';
    csvContent += 'Category,Score\n';
    csvContent += `Overall,${analyticsData.riskAssessment.overallScore}\n`;
    csvContent += `Capacity,${analyticsData.riskAssessment.categories.capacity}\n`;
    csvContent += `Performance,${analyticsData.riskAssessment.categories.performance}\n`;
    csvContent += `Cost,${analyticsData.riskAssessment.categories.cost}\n`;
    csvContent += `Reliability,${analyticsData.riskAssessment.categories.reliability}\n\n`;

    // Recommendations Section
    csvContent += 'RECOMMENDATIONS\n';
    csvContent += 'Priority,Type,Title,Description,Impact,Effort,Potential Savings\n';
    analyticsData.recommendations.forEach((rec: any) => {
      csvContent += `${rec.priority},${rec.type},"${rec.title}","${rec.description}","${rec.impact}",${rec.effort},${rec.potentialSavings || 'N/A'}\n`;
    });

    downloadData(csvContent, filename, 'text/csv');
  } else if (options.format === 'json') {
    const reportData = {
      generatedAt: new Date().toISOString(),
      reportType: 'Advanced Lambda Analytics',
      ...analyticsData
    };
    const jsonData = JSON.stringify(reportData, null, 2);
    downloadData(jsonData, filename, 'application/json');
  }
}

// Export capacity forecast data
export function exportCapacityForecast(forecastData: any[], options: ExportOptions = { format: 'csv' }) {
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = options.filename || `lambda-capacity-forecast-${timestamp}.${options.format}`;

  if (options.format === 'csv') {
    const headers = ['date', 'predicted', 'confidence', 'trend'];
    const csvData = convertToCSV(forecastData, headers);
    downloadData(csvData, filename, 'text/csv');
  } else {
    const jsonData = JSON.stringify(forecastData, null, 2);
    downloadData(jsonData, filename, 'application/json');
  }
}