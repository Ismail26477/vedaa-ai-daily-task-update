import React from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useTasks } from '@/contexts/TaskContext';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Video, Clock, CheckCircle, Plus, ExternalLink } from 'lucide-react';

const EditorDashboard = () => {
  const { user } = useAuth();
  const { editorTasks } = useTasks();

  const myTasks = editorTasks.filter(task => task.editorId === user?.id);
  const pendingTasks = myTasks.filter(t => t.status === 'pending').length;
  const reviewedTasks = myTasks.filter(t => t.status === 'reviewed').length;
  const approvedTasks = myTasks.filter(t => t.status === 'approved').length;
  const totalVideos = myTasks.reduce((acc, task) => acc + task.videoDeliverables.length, 0);

  const recentTasks = myTasks.slice(0, 5);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Welcome, {user?.name}</h1>
            <p className="text-muted-foreground mt-1">Manage your video deliverables and submissions</p>
          </div>
          <Link to="/editor-new-entry">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Submission
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Submissions"
            value={myTasks.length}
            icon={<Video className="h-5 w-5" />}
            trend={{ value: 0, isPositive: true }}
          />
          <StatsCard
            title="Total Videos"
            value={totalVideos}
            icon={<Video className="h-5 w-5" />}
            trend={{ value: 0, isPositive: true }}
          />
          <StatsCard
            title="Pending Review"
            value={pendingTasks}
            icon={<Clock className="h-5 w-5" />}
            trend={{ value: 0, isPositive: false }}
          />
          <StatsCard
            title="Approved"
            value={approvedTasks}
            icon={<CheckCircle className="h-5 w-5" />}
            trend={{ value: 0, isPositive: true }}
          />
        </div>

        {/* Recent Submissions */}
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Submissions</CardTitle>
            <Link to="/editor-tasks">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentTasks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Video className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No submissions yet. Start by adding your first video deliverable!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg bg-muted/30 gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{task.submissionDate}</span>
                        <Badge variant={
                          task.status === 'approved' ? 'default' :
                          task.status === 'reviewed' ? 'secondary' : 'outline'
                        }>
                          {task.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {task.videoDeliverables.length} video(s) submitted
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {task.videoDeliverables.slice(0, 3).map((video, idx) => (
                        <a
                          key={video.id}
                          href={video.driveLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-1 rounded hover:bg-primary/20 transition-colors"
                        >
                          {video.title.substring(0, 15)}{video.title.length > 15 ? '...' : ''}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                      {task.videoDeliverables.length > 3 && (
                        <span className="text-xs text-muted-foreground px-2 py-1">
                          +{task.videoDeliverables.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default EditorDashboard;
