import { DailyTask } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import { Calendar, Clock, Briefcase, FileText, MessageSquare } from 'lucide-react';

interface TaskDetailDialogProps {
  task: DailyTask | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TaskDetailDialog({ task, open, onOpenChange }: TaskDetailDialogProps) {
  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Task Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header Info */}
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              {format(new Date(task.date), 'MMMM dd, yyyy')}
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              {task.checkInTime} - {task.checkOutTime} ({task.workingHours}h)
            </div>
            <Badge variant="secondary">
              <Briefcase className="h-3 w-3 mr-1" />
              {task.projectName}
            </Badge>
          </div>

          <Separator />

          {/* Employee Info */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-2">Employee</h4>
            <p className="text-foreground font-medium">{task.employeeName}</p>
          </div>

          {/* Work Done */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Work Completed
            </h4>
            <p className="text-foreground bg-secondary/50 rounded-lg p-4">
              {task.workDone}
            </p>
          </div>

          {/* Research */}
          {task.researchDone && task.researchDone !== 'None' && (
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-2">Research Done</h4>
              <p className="text-foreground bg-secondary/50 rounded-lg p-4">
                {task.researchDone}
              </p>
            </div>
          )}

          {/* Remarks Section */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Remarks
            </h4>

            {task.employeeRemarks && (
              <div className="border border-border rounded-lg p-4">
                <p className="text-xs text-muted-foreground mb-1">Employee Remarks</p>
                <p className="text-foreground">{task.employeeRemarks}</p>
              </div>
            )}

            {task.managerRemarks && (
              <div className="border border-primary/30 bg-primary/5 rounded-lg p-4">
                <p className="text-xs text-primary mb-1">Manager Remarks</p>
                <p className="text-foreground">{task.managerRemarks}</p>
              </div>
            )}

            {task.adminRemarks && (
              <div className="border border-accent/30 bg-accent/5 rounded-lg p-4">
                <p className="text-xs text-accent mb-1">Admin Remarks</p>
                <p className="text-foreground">{task.adminRemarks}</p>
              </div>
            )}
          </div>

          {/* Status */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <span className="text-sm text-muted-foreground">Status</span>
            <Badge
              variant={
                task.status === 'approved'
                  ? 'default'
                  : task.status === 'reviewed'
                  ? 'secondary'
                  : 'outline'
              }
            >
              {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
            </Badge>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
