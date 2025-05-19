import React from 'react';
import { LambdaDetail } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HardDriveIcon, ClockIcon, AlertTriangleIcon, SaveIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ConfigurationRecommendationsProps {
  lambdaDetail: LambdaDetail;
  onApplyRecommendation: (type: string, value: number) => void;
}

const ConfigurationRecommendations: React.FC<ConfigurationRecommendationsProps> = ({
  lambdaDetail,
  onApplyRecommendation
}) => {
  // Create formatted currency display
  const formatCurrency = (value: number | undefined): string => {
    if (value === undefined) return 'N/A';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  };

  // Calculate total potential savings
  const totalSavings = lambdaDetail.recommendations
    .reduce((total, rec) => total + (rec.estimatedSavings || 0), 0);

  const hasMemoryRecommendation = lambdaDetail.estimatedOptimalMemory !== undefined;
  const hasTimeoutRecommendation = lambdaDetail.estimatedOptimalTimeout !== undefined;
  const hasHighErrorRate = (lambdaDetail.errorRate || 0) > 5;
  const hasHighColdStarts = (lambdaDetail.coldStartPercentage || 0) > 15;

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        <CardTitle className="flex justify-between items-center">
          <span>Configuration Recommendations</span>
          {totalSavings > 0 && (
            <span className="text-green-600 text-sm font-normal">
              Potential savings: {formatCurrency(totalSavings)}/month
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!hasMemoryRecommendation && !hasTimeoutRecommendation && !hasHighErrorRate && !hasHighColdStarts && (
          <div className="text-center py-6 text-gray-500">
            <p>No configuration recommendations at this time</p>
            <p className="text-sm mt-1">Lambda function appears to be well optimized</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Memory Recommendation */}
          {hasMemoryRecommendation && (
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
              <div className="flex items-start">
                <div className="mr-3 bg-blue-100 p-2 rounded-full">
                  <HardDriveIcon className="h-5 w-5 text-blue-700" />
                </div>
                <div>
                  <h3 className="font-medium text-blue-800">Memory Optimization</h3>
                  <p className="text-sm text-blue-700 mt-1">
                    Current: {lambdaDetail.memorySize}MB → Recommended: {lambdaDetail.estimatedOptimalMemory}MB
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    Memory utilization is {lambdaDetail.memoryUtilization}%, suggesting your function is over-provisioned.
                  </p>
                  <div className="mt-2 flex justify-between items-center">
                    <span className="text-sm text-green-600 font-medium">
                      Est. savings: {formatCurrency(lambdaDetail.recommendations.find(r => r.title.includes('memory'))?.estimatedSavings)}/month
                    </span>
                    <Button 
                      size="sm" 
                      className="bg-blue-600 hover:bg-blue-700"
                      onClick={() => onApplyRecommendation('memory', lambdaDetail.estimatedOptimalMemory || 128)}
                    >
                      Apply
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Timeout Recommendation */}
          {hasTimeoutRecommendation && (
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
              <div className="flex items-start">
                <div className="mr-3 bg-purple-100 p-2 rounded-full">
                  <ClockIcon className="h-5 w-5 text-purple-700" />
                </div>
                <div>
                  <h3 className="font-medium text-purple-800">Timeout Optimization</h3>
                  <p className="text-sm text-purple-700 mt-1">
                    Current: {lambdaDetail.timeout}s → Recommended: {lambdaDetail.estimatedOptimalTimeout}s
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    Function completes in avg. {lambdaDetail.avgDuration}ms, timeout is significantly higher than needed.
                  </p>
                  <div className="mt-2 flex justify-end">
                    <Button 
                      size="sm" 
                      className="bg-purple-600 hover:bg-purple-700"
                      onClick={() => onApplyRecommendation('timeout', lambdaDetail.estimatedOptimalTimeout || 10)}
                    >
                      Apply
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error Rate Alert */}
          {hasHighErrorRate && (
            <div className="bg-red-50 p-4 rounded-lg border border-red-100">
              <div className="flex items-start">
                <div className="mr-3 bg-red-100 p-2 rounded-full">
                  <AlertTriangleIcon className="h-5 w-5 text-red-700" />
                </div>
                <div>
                  <h3 className="font-medium text-red-800">High Error Rate</h3>
                  <p className="text-sm text-red-700 mt-1">
                    Current error rate: {lambdaDetail.errorRate?.toFixed(1)}% (threshold: 5%)
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    Investigate logs to identify and fix the root cause of errors.
                  </p>
                  <div className="mt-2 flex justify-end">
                    <Button 
                      size="sm" 
                      className="bg-red-600 hover:bg-red-700"
                    >
                      View Logs
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Cold Start Alert */}
          {hasHighColdStarts && (
            <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
              <div className="flex items-start">
                <div className="mr-3 bg-amber-100 p-2 rounded-full">
                  <SaveIcon className="h-5 w-5 text-amber-700" />
                </div>
                <div>
                  <h3 className="font-medium text-amber-800">High Cold Start Rate</h3>
                  <p className="text-sm text-amber-700 mt-1">
                    Cold start rate: {lambdaDetail.coldStartPercentage?.toFixed(1)}% (avg. duration: {lambdaDetail.avgColdStartDuration}ms)
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    Consider provisioned concurrency to improve responsiveness and reduce latency.
                  </p>
                  <div className="mt-2 flex justify-end">
                    <Button 
                      size="sm" 
                      className="bg-amber-600 hover:bg-amber-700"
                    >
                      Enable Provisioned Concurrency
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ConfigurationRecommendations;