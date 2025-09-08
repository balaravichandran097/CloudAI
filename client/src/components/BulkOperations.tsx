import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { PowerIcon, TrashIcon, SettingsIcon, RefreshCwIcon } from 'lucide-react';

interface BulkOperationsProps {
  selectedFunctions: number[];
  allFunctions: any[];
  onSelectAll: (selected: boolean) => void;
  onSelectFunction: (functionId: number, selected: boolean) => void;
  onClearSelection: () => void;
}

const BulkOperations: React.FC<BulkOperationsProps> = ({
  selectedFunctions,
  allFunctions,
  onSelectAll,
  onSelectFunction,
  onClearSelection
}) => {
  const { toast } = useToast();
  const [operation, setOperation] = useState<string>('');
  const [confirmDialog, setConfirmDialog] = useState<boolean>(false);
  const [processing, setProcessing] = useState<boolean>(false);

  const selectedCount = selectedFunctions.length;
  const allSelected = selectedCount === allFunctions.length && allFunctions.length > 0;
  const someSelected = selectedCount > 0 && selectedCount < allFunctions.length;

  const handleSelectAll = (checked: boolean) => {
    onSelectAll(checked);
  };

  const handleBulkOperation = async (operationType: string) => {
    setProcessing(true);
    setConfirmDialog(false);
    
    try {
      // Simulate API call for bulk operations
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const selectedFunctionNames = allFunctions
        .filter(fn => selectedFunctions.includes(fn.id))
        .map(fn => fn.name);
      
      let successMessage = '';
      let description = '';
      
      switch (operationType) {
        case 'enable':
          successMessage = 'Functions enabled successfully';
          description = `Enabled ${selectedCount} Lambda functions`;
          break;
        case 'disable':
          successMessage = 'Functions disabled successfully';
          description = `Disabled ${selectedCount} Lambda functions`;
          break;
        case 'delete':
          successMessage = 'Functions deleted successfully';
          description = `Deleted ${selectedCount} Lambda functions`;
          break;
        case 'restart':
          successMessage = 'Functions restarted successfully';
          description = `Restarted ${selectedCount} Lambda functions`;
          break;
        case 'update-memory':
          successMessage = 'Memory configuration updated';
          description = `Updated memory configuration for ${selectedCount} functions`;
          break;
        case 'update-timeout':
          successMessage = 'Timeout configuration updated';
          description = `Updated timeout configuration for ${selectedCount} functions`;
          break;
        default:
          successMessage = 'Operation completed successfully';
          description = `Applied operation to ${selectedCount} functions`;
      }

      toast({
        title: successMessage,
        description: description,
      });
      
      onClearSelection();
    } catch (error) {
      toast({
        title: 'Operation failed',
        description: 'Failed to complete bulk operation. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const getOperationDetails = (operationType: string) => {
    switch (operationType) {
      case 'enable':
        return {
          title: 'Enable Functions',
          description: 'This will enable all selected Lambda functions. They will be able to process invocations.',
          action: 'Enable',
          variant: 'default' as const
        };
      case 'disable':
        return {
          title: 'Disable Functions',
          description: 'This will disable all selected Lambda functions. They will not process any invocations.',
          action: 'Disable',
          variant: 'secondary' as const
        };
      case 'delete':
        return {
          title: 'Delete Functions',
          description: 'This will permanently delete all selected Lambda functions. This action cannot be undone.',
          action: 'Delete',
          variant: 'destructive' as const
        };
      case 'restart':
        return {
          title: 'Restart Functions',
          description: 'This will restart all selected Lambda functions to apply any pending configuration changes.',
          action: 'Restart',
          variant: 'default' as const
        };
      case 'update-memory':
        return {
          title: 'Update Memory Configuration',
          description: 'This will optimize memory configuration for selected functions based on usage patterns.',
          action: 'Update Memory',
          variant: 'default' as const
        };
      case 'update-timeout':
        return {
          title: 'Update Timeout Configuration',
          description: 'This will optimize timeout configuration for selected functions based on execution patterns.',
          action: 'Update Timeout',
          variant: 'default' as const
        };
      default:
        return {
          title: 'Apply Operation',
          description: 'Apply the selected operation to all selected functions.',
          action: 'Apply',
          variant: 'default' as const
        };
    }
  };

  if (selectedCount === 0) {
    return (
      <div className="flex items-center space-x-4 p-4 bg-gray-50 border rounded-lg">
        <Checkbox 
          checked={allSelected}
          indeterminate={someSelected}
          onCheckedChange={handleSelectAll}
        />
        <span className="text-sm text-gray-600">Select functions to perform bulk operations</span>
      </div>
    );
  }

  const operationDetails = getOperationDetails(operation);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-center space-x-4">
          <Checkbox 
            checked={allSelected}
            indeterminate={someSelected}
            onCheckedChange={handleSelectAll}
          />
          <div className="flex items-center space-x-2">
            <Badge variant="secondary">{selectedCount} selected</Badge>
            <span className="text-sm text-gray-600">
              {selectedCount === 1 ? '1 function selected' : `${selectedCount} functions selected`}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={operation} onValueChange={setOperation}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select operation" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="enable">
                <div className="flex items-center space-x-2">
                  <PowerIcon className="h-4 w-4" />
                  <span>Enable Functions</span>
                </div>
              </SelectItem>
              <SelectItem value="disable">
                <div className="flex items-center space-x-2">
                  <PowerIcon className="h-4 w-4" />
                  <span>Disable Functions</span>
                </div>
              </SelectItem>
              <SelectItem value="restart">
                <div className="flex items-center space-x-2">
                  <RefreshCwIcon className="h-4 w-4" />
                  <span>Restart Functions</span>
                </div>
              </SelectItem>
              <SelectItem value="update-memory">
                <div className="flex items-center space-x-2">
                  <SettingsIcon className="h-4 w-4" />
                  <span>Optimize Memory</span>
                </div>
              </SelectItem>
              <SelectItem value="update-timeout">
                <div className="flex items-center space-x-2">
                  <SettingsIcon className="h-4 w-4" />
                  <span>Optimize Timeout</span>
                </div>
              </SelectItem>
              <SelectItem value="delete">
                <div className="flex items-center space-x-2">
                  <TrashIcon className="h-4 w-4" />
                  <span>Delete Functions</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
          
          <Dialog open={confirmDialog} onOpenChange={setConfirmDialog}>
            <DialogTrigger asChild>
              <Button 
                variant="default"
                disabled={!operation || processing}
                onClick={() => setConfirmDialog(true)}
              >
                {processing ? 'Processing...' : 'Apply'}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{operationDetails.title}</DialogTitle>
                <DialogDescription>
                  {operationDetails.description}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium mb-2">Selected Functions:</h4>
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    {allFunctions
                      .filter(fn => selectedFunctions.includes(fn.id))
                      .map(fn => (
                        <div key={fn.id} className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                          {fn.name} ({fn.region})
                        </div>
                      ))}
                  </div>
                </div>
              </div>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setConfirmDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  variant={operationDetails.variant}
                  onClick={() => handleBulkOperation(operation)}
                  disabled={processing}
                >
                  {processing ? 'Processing...' : operationDetails.action}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Button variant="outline" onClick={onClearSelection}>
            Clear Selection
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BulkOperations;