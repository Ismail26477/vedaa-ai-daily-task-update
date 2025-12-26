import { useState } from 'react';
import { DailyTask } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { useTasks } from '@/contexts/TaskContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

interface AddRemarkDialogProps {
  task: DailyTask | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddRemarkDialog({ task, open, onOpenChange }: AddRemarkDialogProps) {
  const { user } = useAuth();
  const { updateTask } = useTasks();
  const [remark, setRemark] = useState('');
  const [status, setStatus] = useState<DailyTask['status']>('reviewed');

  if (!task) return null;

  const handleSubmit = () => {
    const remarkField = user?.role === 'admin' ? 'adminRemarks' : 'managerRemarks';
    
    updateTask(task.id, {
      [remarkField]: remark,
      status,
    });

    toast.success('Remark added successfully');
    setRemark('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Remark</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Task</Label>
            <p className="text-sm text-muted-foreground">
              {task.employeeName} - {task.date}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="remark">Your Remark</Label>
            <Textarea
              id="remark"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="Enter your feedback or remarks..."
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label>Update Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as DailyTask['status'])}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="reviewed">Reviewed</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!remark.trim()}>
            Save Remark
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
