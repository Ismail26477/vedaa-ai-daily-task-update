import { useAuth } from '@/contexts/AuthContext';
import { useTasks } from '@/contexts/TaskContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { TaskTable } from '@/components/dashboard/TaskTable';
import { TaskDetailDialog } from '@/components/dashboard/TaskDetailDialog';
import { useState } from 'react';
import { DailyTask } from '@/types';

export default function MyTasks() {
  const { user } = useAuth();
  const { getTasksByEmployee } = useTasks();
  const [selectedTask, setSelectedTask] = useState<DailyTask | null>(null);
  const [viewOpen, setViewOpen] = useState(false);

  const myTasks = user ? getTasksByEmployee(user.id) : [];

  const handleView = (task: DailyTask) => {
    setSelectedTask(task);
    setViewOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Task History</h1>
          <p className="text-muted-foreground">View all your submitted tasks</p>
        </div>

        <TaskTable
          tasks={myTasks}
          showEmployee={false}
          onView={handleView}
        />
      </div>

      <TaskDetailDialog
        task={selectedTask}
        open={viewOpen}
        onOpenChange={setViewOpen}
      />
    </DashboardLayout>
  );
}
