import React, { useState } from 'react';
import { LambdaFunction } from '@/types';
import { Checkbox } from '@/components/ui/checkbox';
import { getUtilizationColor, getStatusBadgeClasses, getEventSourceBadgeClasses } from '@/lib/colorUtils';
import { ChartLineIcon, MoreVerticalIcon, CodeIcon, PlayIcon, PauseIcon, SettingsIcon, TrashIcon, CopyIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface LambdaTableProps {
  functions: LambdaFunction[];
  paginationInfo: {
    totalItems: number;
    currentPage: number;
    totalPages: number;
    itemsPerPage: number;
  };
  onPageChange: (page: number) => void;
  onFunctionClick: (functionId: number) => void;
  sortBy: string;
  onSortChange: (field: string) => void;
  selectedFunctions?: number[];
  onSelectFunction?: (functionId: number, selected: boolean) => void;
}

const LambdaTable: React.FC<LambdaTableProps> = ({
  functions,
  paginationInfo,
  onPageChange,
  onFunctionClick,
  sortBy,
  onSortChange,
  selectedFunctions = [],
  onSelectFunction
}) => {
  const { toast } = useToast();

  const handleAction = (action: string, functionName: string) => {
    toast({
      title: `${action} Function`,
      description: `${action} action triggered for ${functionName}`,
      duration: 3000,
    });
  };
  const renderPaginationItems = () => {
    const { currentPage, totalPages } = paginationInfo;
    const items = [];
    
    // Always show first page
    items.push(
      <PaginationItem key="page-1">
        <PaginationLink
          isActive={currentPage === 1}
          onClick={() => onPageChange(1)}
        >
          1
        </PaginationLink>
      </PaginationItem>
    );
    
    // Show ellipsis if needed
    if (currentPage > 3) {
      items.push(
        <PaginationItem key="ellipsis-1">
          <PaginationEllipsis />
        </PaginationItem>
      );
    }
    
    // Show previous page if not first or second
    if (currentPage > 2) {
      items.push(
        <PaginationItem key={`page-${currentPage - 1}`}>
          <PaginationLink
            onClick={() => onPageChange(currentPage - 1)}
          >
            {currentPage - 1}
          </PaginationLink>
        </PaginationItem>
      );
    }
    
    // Show current page if not first
    if (currentPage !== 1 && currentPage !== totalPages) {
      items.push(
        <PaginationItem key={`page-${currentPage}`}>
          <PaginationLink
            isActive
            onClick={() => onPageChange(currentPage)}
          >
            {currentPage}
          </PaginationLink>
        </PaginationItem>
      );
    }
    
    // Show next page if not last
    if (currentPage < totalPages - 1) {
      items.push(
        <PaginationItem key={`page-${currentPage + 1}`}>
          <PaginationLink
            onClick={() => onPageChange(currentPage + 1)}
          >
            {currentPage + 1}
          </PaginationLink>
        </PaginationItem>
      );
    }
    
    // Show ellipsis if needed
    if (currentPage < totalPages - 2) {
      items.push(
        <PaginationItem key="ellipsis-2">
          <PaginationEllipsis />
        </PaginationItem>
      );
    }
    
    // Always show last page if more than 1 page
    if (totalPages > 1) {
      items.push(
        <PaginationItem key={`page-${totalPages}`}>
          <PaginationLink
            isActive={currentPage === totalPages}
            onClick={() => onPageChange(totalPages)}
          >
            {totalPages}
          </PaginationLink>
        </PaginationItem>
      );
    }
    
    return items;
  };
  
  return (
    <div className="bg-white rounded-lg shadow mb-6 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-200 flex justify-between">
        <h2 className="text-lg font-semibold">Lambda Functions</h2>
        <div className="flex items-center space-x-2 text-sm">
          <span className="text-gray-500">Sort by:</span>
          <select 
            className="bg-white border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#FF9900] focus:border-[#FF9900]"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
          >
            <option value="utilization">Capacity Utilization</option>
            <option value="name">Name</option>
            <option value="runtime">Runtime</option>
            <option value="region">Region</option>
          </select>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {onSelectFunction && <TableHead className="w-[50px]"></TableHead>}
              <TableHead className="w-[250px]">Function Name</TableHead>
              <TableHead>Runtime</TableHead>
              <TableHead>Event Sources</TableHead>
              <TableHead>Max Capacity</TableHead>
              <TableHead>Utilization</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {functions.map((func) => (
              <TableRow key={func.id} className="hover:bg-gray-50">
                {onSelectFunction && (
                  <TableCell>
                    <Checkbox
                      checked={selectedFunctions.includes(func.id)}
                      onCheckedChange={(checked: boolean) => onSelectFunction(func.id, checked)}
                    />
                  </TableCell>
                )}
                <TableCell>
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-8 w-8 bg-blue-100 rounded-md flex items-center justify-center text-blue-600">
                      <CodeIcon className="h-4 w-4" />
                    </div>
                    <div className="ml-3">
                      <div className="text-base font-bold text-gray-900 font-mono">{func.name}</div>
                      <div className="text-xs text-gray-500">{func.region}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-900">{func.runtime}</div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {func.eventSources.map((source, idx) => (
                      <span 
                        key={`${func.id}-source-${idx}`} 
                        className={`px-2 py-1 text-xs rounded-full ${getEventSourceBadgeClasses(source)}`}
                      >
                        {source}
                      </span>
                    ))}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-900 font-mono">{func.maxCapacity.toLocaleString()}{func.maxCapacityUnit}</div>
                  {func.capacityInfo && (
                    <div className="text-xs text-gray-500">{func.capacityInfo}</div>
                  )}
                </TableCell>
                <TableCell>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className={`${getUtilizationColor(func.utilization)} h-2.5 rounded-full`} style={{ width: `${func.utilization}%` }}></div>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">{func.utilization}% of capacity</div>
                </TableCell>
                <TableCell>
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusBadgeClasses(func.status)}`}>
                    {func.status}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-[#232F3E] hover:text-[#FF9900] p-1"
                      onClick={() => func.id && onFunctionClick(func.id)}
                    >
                      <ChartLineIcon className="h-4 w-4" />
                    </Button>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-[#232F3E] hover:text-[#FF9900] p-1"
                        >
                          <MoreVerticalIcon className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem 
                          onClick={() => handleAction('Invoke', func.name)}
                          className="cursor-pointer"
                        >
                          <PlayIcon className="mr-2 h-4 w-4" />
                          Test Invoke
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleAction('Configure', func.name)}
                          className="cursor-pointer"
                        >
                          <SettingsIcon className="mr-2 h-4 w-4" />
                          Configure
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleAction('Copy ARN', func.name)}
                          className="cursor-pointer"
                        >
                          <CopyIcon className="mr-2 h-4 w-4" />
                          Copy ARN
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => handleAction('Disable', func.name)}
                          className="cursor-pointer"
                        >
                          <PauseIcon className="mr-2 h-4 w-4" />
                          Disable Function
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleAction('Delete', func.name)}
                          className="cursor-pointer text-red-600"
                        >
                          <TrashIcon className="mr-2 h-4 w-4" />
                          Delete Function
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      <div className="px-5 py-3 border-t border-gray-200 flex items-center justify-between">
        <div className="text-sm text-gray-700">
          Showing <span className="font-medium">{(paginationInfo.currentPage - 1) * paginationInfo.itemsPerPage + 1}</span> to{" "}
          <span className="font-medium">
            {Math.min(paginationInfo.currentPage * paginationInfo.itemsPerPage, paginationInfo.totalItems)}
          </span>{" "}
          of <span className="font-medium">{paginationInfo.totalItems}</span> functions
        </div>
        
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious 
                onClick={() => onPageChange(Math.max(1, paginationInfo.currentPage - 1))} 
                disabled={paginationInfo.currentPage === 1}
              />
            </PaginationItem>
            
            {renderPaginationItems()}
            
            <PaginationItem>
              <PaginationNext 
                onClick={() => onPageChange(Math.min(paginationInfo.totalPages, paginationInfo.currentPage + 1))} 
                disabled={paginationInfo.currentPage === paginationInfo.totalPages}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
};

export default LambdaTable;
