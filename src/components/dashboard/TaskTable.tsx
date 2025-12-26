import { DailyTask } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Eye, MessageSquare, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

interface TaskTableProps {
  tasks: DailyTask[];
  showEmployee?: boolean;
  onView?: (task: DailyTask) => void;
  onAddRemark?: (task: DailyTask) => void;
  onDelete?: (taskId: string) => void;
}

export function TaskTable({
  tasks,
  showEmployee = true,
  onView,
  onAddRemark,
  onDelete,
}: TaskTableProps) {
  const getStatusBadge = (status: DailyTask['status']) => {
    const variants: Record<DailyTask['status'], { variant: 'default' | 'secondary' | 'outline'; label: string }> = {
      pending: { variant: 'outline', label: 'Pending' },
      reviewed: { variant: 'secondary', label: 'Reviewed' },
      approved: { variant: 'default', label: 'Approved' },
    };
    return variants[status];
  };

  if (tasks.length === 0) {
    return (
      <div className="bg-card rounded-xl border border-border p-8 text-center">
        <p className="text-muted-foreground">No tasks found</p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Date</TableHead>
            {showEmployee && <TableHead>Employee</TableHead>}
            <TableHead>Project</TableHead>
            <TableHead>Hours</TableHead>
            <TableHead>Work Done</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => {
            const status = getStatusBadge(task.status);
            return (
              <TableRow key={task.id}>
                <TableCell className="font-medium">
                  {format(new Date(task.date), 'MMM dd, yyyy')}
                </TableCell>
                {showEmployee && (
                  <TableCell>{task.employeeName}</TableCell>
                )}
                <TableCell>
                  <Badge variant="secondary" className="font-normal">
                    {task.projectName}
                  </Badge>
                </TableCell>
                <TableCell>{task.workingHours}h</TableCell>
                <TableCell className="max-w-[200px] truncate">
                  {task.workDone}
                </TableCell>
                <TableCell>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {onView && (
                        <DropdownMenuItem onClick={() => onView(task)}>
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                      )}
                      {onAddRemark && (
                        <DropdownMenuItem onClick={() => onAddRemark(task)}>
                          <MessageSquare className="mr-2 h-4 w-4" />
                          Add Remark
                        </DropdownMenuItem>
                      )}
                      {onDelete && (
                        <DropdownMenuItem
                          onClick={() => onDelete(task.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
