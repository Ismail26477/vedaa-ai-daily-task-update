import { useAuth } from '@/contexts/AuthContext';
import { useTasks } from '@/contexts/TaskContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { TaskTable } from '@/components/dashboard/TaskTable';
import { TaskDetailDialog } from '@/components/dashboard/TaskDetailDialog';
import { AddRemarkDialog } from '@/components/dashboard/AddRemarkDialog';
import { useState } from 'react';
import { DailyTask } from '@/types';
import { Users, ClipboardCheck, Clock, AlertCircle } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { tasks, users } = useTasks();
  const [selectedTask, setSelectedTask] = useState<DailyTask | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [remarkOpen, setRemarkOpen] = useState(false);

  const totalEmployees = users.filter(u => u.role === 'employee').length;
  const totalManagers = users.filter(u => u.role === 'manager').length;
  const pendingTasks = tasks.filter(t => t.status === 'pending').length;
  const totalHours = tasks.reduce((sum, t) => sum + t.workingHours, 0);

  const handleView = (task: DailyTask) => {
    setSelectedTask(task);
    setViewOpen(true);
  };

  const handleAddRemark = (task: DailyTask) => {
    setSelectedTask(task);
    setRemarkOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.name}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Employees"
            value={totalEmployees}
            icon={<Users className="h-5 w-5" />}
          />
          <StatsCard
            title="Total Managers"
            value={totalManagers}
            icon={<Users className="h-5 w-5" />}
          />
          <StatsCard
            title="Total Tasks"
            value={tasks.length}
            icon={<ClipboardCheck className="h-5 w-5" />}
          />
          <StatsCard
            title="Pending Reviews"
            value={pendingTasks}
            icon={<AlertCircle className="h-5 w-5" />}
          />
        </div>

        {/* Recent Tasks */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Recent Task Entries</h2>
          <TaskTable
            tasks={tasks.slice(0, 10)}
            onView={handleView}
            onAddRemark={handleAddRemark}
          />
        </div>
      </div>

      <TaskDetailDialog
        task={selectedTask}
        open={viewOpen}
        onOpenChange={setViewOpen}
      />

      <AddRemarkDialog
        task={selectedTask}
        open={remarkOpen}
        onOpenChange={setRemarkOpen}
      />
    </DashboardLayout>
  );
}
