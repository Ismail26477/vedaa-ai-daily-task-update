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

export default function ManagerDashboard() {
  const { user } = useAuth();
  const { getTasksByManager, getEmployeesByManager } = useTasks();
  const [selectedTask, setSelectedTask] = useState<DailyTask | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [remarkOpen, setRemarkOpen] = useState(false);

  const teamTasks = user ? getTasksByManager(user.id) : [];
  const teamMembers = user ? getEmployeesByManager(user.id) : [];
  const pendingTasks = teamTasks.filter(t => t.status === 'pending').length;
  const totalHours = teamTasks.reduce((sum, t) => sum + t.workingHours, 0);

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
          <h1 className="text-2xl font-bold text-foreground">Manager Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.name}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Team Members"
            value={teamMembers.length}
            icon={<Users className="h-5 w-5" />}
          />
          <StatsCard
            title="Team Tasks"
            value={teamTasks.length}
            icon={<ClipboardCheck className="h-5 w-5" />}
          />
          <StatsCard
            title="Total Hours"
            value={`${totalHours}h`}
            icon={<Clock className="h-5 w-5" />}
          />
          <StatsCard
            title="Pending Reviews"
            value={pendingTasks}
            icon={<AlertCircle className="h-5 w-5" />}
          />
        </div>

        {/* Team Tasks */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Team Task Entries</h2>
          <TaskTable
            tasks={teamTasks}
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
