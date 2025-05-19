import React from 'react';
import { LambdaDetail } from '@/types';
import { getRecommendationClasses, getRecommendationTitleColor, getRecommendationTextColor, getRecommendationButtonClasses, getEventSourceBadgeClasses } from '@/lib/colorUtils';
import { GlobeIcon, CalendarIcon, XIcon } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface LambdaDetailModalProps {
  open: boolean;
  onClose: () => void;
  lambdaDetail: LambdaDetail | null;
  loading: boolean;
}

const LambdaDetailModal: React.FC<LambdaDetailModalProps> = ({
  open,
  onClose,
  lambdaDetail,
  loading
}) => {
  if (!lambdaDetail && !loading) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">
            Lambda Function Details: <span className="font-mono">{loading ? "Loading..." : lambdaDetail?.name}</span>
          </DialogTitle>
        </DialogHeader>
        
        {loading ? (
          <div className="p-6 flex justify-center">
            <div className="animate-pulse">Loading function details...</div>
          </div>
        ) : lambdaDetail && (
          <div className="p-6">
            {/* Function Configuration */}
            <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
              <h3 className="text-md font-medium text-gray-700 mb-3">Function Configuration</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <h4 className="text-xs font-medium text-gray-500">Runtime</h4>
                  <p className="font-mono text-sm">{lambdaDetail.runtime}</p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-gray-500">Region</h4>
                  <p className="font-mono text-sm">{lambdaDetail.region}</p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-gray-500">Memory</h4>
                  <p className="font-mono text-sm">{lambdaDetail.memorySize || 'N/A'} MB</p>
                  {lambdaDetail.estimatedOptimalMemory && (
                    <p className="text-xs text-green-600">Recommended: {lambdaDetail.estimatedOptimalMemory} MB</p>
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-medium text-gray-500">Timeout</h4>
                  <p className="font-mono text-sm">{lambdaDetail.timeout || 'N/A'} sec</p>
                  {lambdaDetail.estimatedOptimalTimeout && (
                    <p className="text-xs text-green-600">Recommended: {lambdaDetail.estimatedOptimalTimeout} sec</p>
                  )}
                </div>
              </div>
            </div>

            {/* Function Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-gray-500 mb-1">Max Invocation Capacity</h3>
                <p className="text-2xl font-semibold font-mono">{lambdaDetail.maxCapacity.toLocaleString()}{lambdaDetail.maxCapacityUnit}</p>
                <p className="text-xs text-gray-500 mt-1">{lambdaDetail.capacityInfo}</p>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-gray-500 mb-1">Current Utilization</h3>
                <p className="text-2xl font-semibold font-mono">{lambdaDetail.currentUtilization}%</p>
                {lambdaDetail.peakUtilization && (
                  <p className="text-xs text-red-600 mt-1">Reached {lambdaDetail.peakUtilization}% during peak hours</p>
                )}
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-gray-500 mb-1">Avg. Duration</h3>
                <p className="text-2xl font-semibold font-mono">{lambdaDetail.avgDuration} ms</p>
                {lambdaDetail.p95Duration && (
                  <p className="text-xs text-gray-500 mt-1">P95: {lambdaDetail.p95Duration} ms</p>
                )}
              </div>
            </div>
            
            {/* Additional Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-gray-500 mb-1">Error Rate</h3>
                <p className="text-xl font-semibold font-mono">{lambdaDetail.errorRate !== undefined ? `${lambdaDetail.errorRate}%` : 'N/A'}</p>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-gray-500 mb-1">Throttle Rate</h3>
                <p className="text-xl font-semibold font-mono">{lambdaDetail.throttleRate !== undefined ? `${lambdaDetail.throttleRate}%` : 'N/A'}</p>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-gray-500 mb-1">Cold Start %</h3>
                <p className="text-xl font-semibold font-mono">{lambdaDetail.coldStartPercentage !== undefined ? `${lambdaDetail.coldStartPercentage}%` : 'N/A'}</p>
                {lambdaDetail.avgColdStartDuration && (
                  <p className="text-xs text-gray-500 mt-1">Avg. Duration: {lambdaDetail.avgColdStartDuration} ms</p>
                )}
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-gray-500 mb-1">Memory Utilization</h3>
                <p className="text-xl font-semibold font-mono">{lambdaDetail.memoryUtilization !== undefined ? `${lambdaDetail.memoryUtilization}%` : 'N/A'}</p>
              </div>
            </div>
            
            {/* Cost Analysis */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-6">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-md font-medium text-blue-700">Cost Analysis</h3>
                <div className="text-sm text-blue-600 font-semibold">
                  Est. Monthly Cost: ${lambdaDetail.costPerMonth?.toFixed(2) || 'N/A'}
                </div>
              </div>
              {lambdaDetail.recommendations?.some(rec => rec.estimatedSavings) && (
                <div className="bg-white p-3 rounded border border-blue-100">
                  <div className="text-sm text-green-600 font-medium">
                    Potential Monthly Savings: ${
                      lambdaDetail.recommendations
                        .reduce((total, rec) => total + (rec.estimatedSavings || 0), 0)
                        .toFixed(2)
                    }
                  </div>
                  <div className="text-xs text-gray-500 mt-1">By implementing the suggested optimizations</div>
                </div>
              )}
            </div>
            
            {/* Invocation Chart */}
            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Invocation Patterns</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={lambdaDetail.invocationPatterns}
                    margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis 
                      dataKey="timestamp" 
                      tick={{ fontSize: 12, fill: '#6B7280' }} 
                      axisLine={{ stroke: '#E5E7EB' }}
                      tickLine={false}
                    />
                    <YAxis 
                      tick={{ fontSize: 12, fill: '#6B7280' }}
                      axisLine={{ stroke: '#E5E7EB' }}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(value: number) => [value, 'Invocations']}
                      labelFormatter={(label) => `Time: ${label}`}
                      contentStyle={{ 
                        backgroundColor: '#FFFFFF', 
                        border: '1px solid #E5E7EB',
                        borderRadius: '0.375rem',
                        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="invocations" 
                      stroke="#3B82F6" 
                      strokeWidth={2} 
                      dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                      activeDot={{ fill: '#2563EB', strokeWidth: 2, r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            {/* Event Source Details */}
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Event Source Configuration</h3>
              
              {lambdaDetail.eventSources.map((eventSource, idx) => (
                <div key={`event-source-${idx}`} className="bg-gray-50 p-4 rounded-lg mb-4">
                  <div className="flex items-center mb-4">
                    <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center text-blue-700">
                      {eventSource.type === 'API Gateway' ? (
                        <GlobeIcon className="h-4 w-4" />
                      ) : (
                        <CalendarIcon className="h-4 w-4" />
                      )}
                    </div>
                    <div className="ml-3">
                      <h4 className="text-sm font-medium">{eventSource.type}</h4>
                      <p className="text-xs text-gray-500">{eventSource.description || 'Event source'}</p>
                    </div>
                    <div className="ml-auto">
                      <span className={`px-2 py-1 text-xs rounded-full ${eventSource.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {eventSource.status}
                      </span>
                    </div>
                  </div>
                  
                  {eventSource.details && (
                    <div className="pl-11">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        {Object.entries(eventSource.details).map(([key, value], detailIdx) => (
                          <div key={`detail-${detailIdx}`}>
                            <p className="text-gray-500 mb-1">{key}</p>
                            <p className={key === 'API Endpoint' ? 'font-mono text-xs bg-gray-100 p-2 rounded' : ''}>
                              {value}
                            </p>
                          </div>
                        ))}
                      </div>
                      
                      {eventSource.warning && (
                        <div className="mt-4 text-sm text-red-600 flex items-center">
                          <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          <span>{eventSource.warning}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            {/* Metric History Charts - Show if available */}
            {lambdaDetail.metricHistory && lambdaDetail.metricHistory.length > 0 && (
              <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
                <h3 className="text-md font-medium text-gray-700 mb-3">Metrics History</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {lambdaDetail.metricHistory.map((metric, idx) => (
                    <div key={`metric-${idx}`} className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="text-sm font-medium text-gray-600 mb-2">{metric.metricName}</h4>
                      <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={metric.timestamps.map((ts, i) => ({
                              timestamp: ts,
                              value: metric.values[i]
                            }))}
                            margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                            <XAxis 
                              dataKey="timestamp" 
                              tick={{ fontSize: 10, fill: '#6B7280' }} 
                              axisLine={{ stroke: '#E5E7EB' }}
                              tickLine={false}
                            />
                            <YAxis 
                              tick={{ fontSize: 10, fill: '#6B7280' }}
                              axisLine={{ stroke: '#E5E7EB' }}
                              tickLine={false}
                            />
                            <Tooltip
                              formatter={(value: number) => [value, metric.metricName]}
                              labelFormatter={(label) => `Time: ${label}`}
                              contentStyle={{ 
                                backgroundColor: '#FFFFFF', 
                                border: '1px solid #E5E7EB',
                                borderRadius: '0.375rem',
                                boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
                              }}
                            />
                            <Line 
                              type="monotone" 
                              dataKey="value" 
                              stroke="#3B82F6" 
                              strokeWidth={2} 
                              dot={{ fill: '#3B82F6', strokeWidth: 2, r: 3 }}
                              activeDot={{ fill: '#2563EB', strokeWidth: 2, r: 5 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations with Impact Scores */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-md font-medium text-gray-700">Recommendations</h3>
                <div className="text-xs text-gray-500">
                  Impact scores: 1 (low) to 10 (high)
                </div>
              </div>
              
              {lambdaDetail.recommendations.map((recommendation, idx) => (
                <div 
                  key={`recommendation-${idx}`} 
                  className={`p-4 rounded-lg border-l-4 ${getRecommendationClasses(recommendation.type)} mb-3`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className={`font-medium ${getRecommendationTitleColor(recommendation.type)}`}>
                        {recommendation.title}
                      </h4>
                      <p className={`text-sm mt-1 ${getRecommendationTextColor(recommendation.type)}`}>
                        {recommendation.description}
                      </p>
                    </div>
                    
                    {recommendation.impact && (
                      <div className="flex flex-col items-end ml-4">
                        <div className="flex space-x-3 mb-2">
                          <div className="text-center">
                            <div className="text-xs text-gray-500">Performance</div>
                            <div className={`text-sm font-medium ${recommendation.impact.performance > 5 ? 'text-green-600' : 'text-gray-600'}`}>
                              {recommendation.impact.performance}/10
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-xs text-gray-500">Cost</div>
                            <div className={`text-sm font-medium ${recommendation.impact.cost > 5 ? 'text-green-600' : 'text-gray-600'}`}>
                              {recommendation.impact.cost}/10
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-xs text-gray-500">Reliability</div>
                            <div className={`text-sm font-medium ${recommendation.impact.reliability > 5 ? 'text-green-600' : 'text-gray-600'}`}>
                              {recommendation.impact.reliability}/10
                            </div>
                          </div>
                        </div>
                        {recommendation.estimatedSavings && (
                          <div className="text-sm font-medium text-green-600">
                            Est. savings: ${recommendation.estimatedSavings.toFixed(2)}/mo
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {recommendation.actionButton && (
                    <div className="mt-3 flex justify-end">
                      <button className={`px-3 py-1 text-sm rounded ${getRecommendationButtonClasses(recommendation.type)}`}>
                        {recommendation.actionButton}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="mr-2">Close</Button>
          <Button className="bg-[#FF9900] hover:bg-[#FFAC31]">View in CloudWatch</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default LambdaDetailModal;
