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
            
            {/* Recommendations */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Recommendations</h3>
              
              {lambdaDetail.recommendations.map((recommendation, idx) => (
                <div 
                  key={`recommendation-${idx}`} 
                  className={`p-4 rounded-lg border-l-4 ${getRecommendationClasses(recommendation.type)} mb-3`}
                >
                  <h4 className={`font-medium ${getRecommendationTitleColor(recommendation.type)}`}>
                    {recommendation.title}
                  </h4>
                  <p className={`text-sm mt-1 ${getRecommendationTextColor(recommendation.type)}`}>
                    {recommendation.description}
                  </p>
                  {recommendation.actionButton && (
                    <button className={`mt-2 px-3 py-1 text-sm rounded ${getRecommendationButtonClasses(recommendation.type)}`}>
                      {recommendation.actionButton}
                    </button>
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
