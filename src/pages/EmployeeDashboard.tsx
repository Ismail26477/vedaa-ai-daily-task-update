import { useAuth } from '@/contexts/AuthContext';
import { useTasks } from '@/contexts/TaskContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { TaskTable } from '@/components/dashboard/TaskTable';
import { TaskDetailDialog } from '@/components/dashboard/TaskDetailDialog';
import { useState } from 'react';
import { DailyTask } from '@/types';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { ClipboardCheck, Clock, CheckCircle, Plus } from 'lucide-react';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const { getTasksByEmployee } = useTasks();
  const navigate = useNavigate();
  const [selectedTask, setSelectedTask] = useState<DailyTask | null>(null);
  const [viewOpen, setViewOpen] = useState(false);

  const myTasks = user ? getTasksByEmployee(user.id) : [];
  const totalHours = myTasks.reduce((sum, t) => sum + t.workingHours, 0);
  const approvedTasks = myTasks.filter(t => t.status === 'approved').length;

  const handleView = (task: DailyTask) => {
    setSelectedTask(task);
    setViewOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">My Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user?.name}</p>
          </div>
          <Button onClick={() => navigate('/new-task')} className="gap-2">
            <Plus className="h-4 w-4" />
            New Entry
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatsCard
            title="Total Entries"
            value={myTasks.length}
            icon={<ClipboardCheck className="h-5 w-5" />}
          />
          <StatsCard
            title="Total Hours"
            value={`${totalHours}h`}
            icon={<Clock className="h-5 w-5" />}
          />
          <StatsCard
            title="Approved"
            value={approvedTasks}
            icon={<CheckCircle className="h-5 w-5" />}
          />
        </div>

        {/* My Tasks */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">My Task History</h2>
          <TaskTable
            tasks={myTasks}
            showEmployee={false}
            onView={handleView}
          />
        </div>
      </div>

      <TaskDetailDialog
        task={selectedTask}
        open={viewOpen}
        onOpenChange={setViewOpen}
      />
    </DashboardLayout>
  );
}
