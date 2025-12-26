import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useTasks } from '@/contexts/TaskContext';
import { Video, ExternalLink, Calendar, MessageSquare } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const EditorTasks = () => {
  const { user } = useAuth();
  const { editorTasks } = useTasks();

  const myTasks = editorTasks
    .filter(task => task.editorId === user?.id)
    .sort((a, b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime());

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Submissions</h1>
          <p className="text-muted-foreground mt-1">View history of all your video deliverables</p>
        </div>

        {myTasks.length === 0 ? (
          <Card className="glass-card">
            <CardContent className="py-12 text-center">
              <Video className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">No submissions yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {myTasks.map((task) => (
              <Card key={task.id} className="glass-card">
                <CardHeader className="pb-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-primary" />
                      {task.submissionDate}
                    </CardTitle>
                    <Badge variant={
                      task.status === 'approved' ? 'default' :
                      task.status === 'reviewed' ? 'secondary' : 'outline'
                    }>
                      {task.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Video Deliverables Table */}
                  <div className="rounded-lg border overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="text-left p-3 font-medium">Sheet</th>
                          <th className="text-left p-3 font-medium">Video Title</th>
                          <th className="text-left p-3 font-medium">Final Video Link</th>
                        </tr>
                      </thead>
                      <tbody>
                        {task.videoDeliverables.map((video, idx) => (
                          <tr key={video.id} className="border-t">
                            <td className="p-3">
                              <span className="bg-primary/10 text-primary text-xs font-medium px-2 py-1 rounded">
                                Sheet {idx + 1}
                              </span>
                            </td>
                            <td className="p-3 font-medium">{video.title}</td>
                            <td className="p-3">
                              <a
                                href={video.driveLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-primary hover:underline"
                              >
                                View Link
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Remarks Section */}
                  {(task.remarks || task.managerRemarks || task.adminRemarks) && (
                    <Accordion type="single" collapsible className="w-full">
                      <AccordionItem value="remarks" className="border-none">
                        <AccordionTrigger className="py-2 hover:no-underline">
                          <span className="flex items-center gap-2 text-sm">
                            <MessageSquare className="h-4 w-4" />
                            View Remarks
                          </span>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-3 pt-2">
                            {task.remarks && (
                              <div className="p-3 rounded-lg bg-muted/30">
                                <p className="text-xs font-medium text-muted-foreground mb-1">Your Remarks</p>
                                <p className="text-sm">{task.remarks}</p>
                              </div>
                            )}
                            {task.managerRemarks && (
                              <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                                <p className="text-xs font-medium text-blue-600 mb-1">Manager Remarks</p>
                                <p className="text-sm">{task.managerRemarks}</p>
                              </div>
                            )}
                            {task.adminRemarks && (
                              <div className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/20">
                                <p className="text-xs font-medium text-purple-600 mb-1">Admin Remarks</p>
                                <p className="text-sm">{task.adminRemarks}</p>
                              </div>
                            )}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default EditorTasks;
