import { useAuth } from '@/contexts/AuthContext';
import { useTasks } from '@/contexts/TaskContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { TaskTable } from '@/components/dashboard/TaskTable';
import { TaskDetailDialog } from '@/components/dashboard/TaskDetailDialog';
import { AddRemarkDialog } from '@/components/dashboard/AddRemarkDialog';
import { useState } from 'react';
import { DailyTask } from '@/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function TeamTasks() {
  const { user } = useAuth();
  const { getTasksByManager, getEmployeesByManager } = useTasks();
  const [selectedTask, setSelectedTask] = useState<DailyTask | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [remarkOpen, setRemarkOpen] = useState(false);

  const teamTasks = user ? getTasksByManager(user.id) : [];
  const teamMembers = user ? getEmployeesByManager(user.id) : [];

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
        <div>
          <h1 className="text-2xl font-bold text-foreground">Team Tasks</h1>
          <p className="text-muted-foreground">Review and manage your team's work</p>
        </div>

        {/* Team Members */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {teamMembers.map((member) => (
            <Card key={member.id}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {member.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">{member.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tasks */}
        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">All Tasks</TabsTrigger>
            <TabsTrigger value="pending">Pending Review</TabsTrigger>
            <TabsTrigger value="reviewed">Reviewed</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-4">
            <TaskTable
              tasks={teamTasks}
              onView={handleView}
              onAddRemark={handleAddRemark}
            />
          </TabsContent>

          <TabsContent value="pending" className="mt-4">
            <TaskTable
              tasks={teamTasks.filter(t => t.status === 'pending')}
              onView={handleView}
              onAddRemark={handleAddRemark}
            />
          </TabsContent>

          <TabsContent value="reviewed" className="mt-4">
            <TaskTable
              tasks={teamTasks.filter(t => t.status !== 'pending')}
              onView={handleView}
              onAddRemark={handleAddRemark}
            />
          </TabsContent>
        </Tabs>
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
