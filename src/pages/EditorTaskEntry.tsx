import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { useTasks } from '@/contexts/TaskContext';
import { toast } from 'sonner';
import { Plus, Trash2, Video, Link2 } from 'lucide-react';
import { VideoDeliverable } from '@/types';

const EditorTaskEntry = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addEditorTask } = useTasks();
  
  const [submissionDate, setSubmissionDate] = useState(new Date().toISOString().split('T')[0]);
  const [videoDeliverables, setVideoDeliverables] = useState<Omit<VideoDeliverable, 'id'>[]>([
    { title: '', driveLink: '' }
  ]);
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addVideoEntry = () => {
    if (videoDeliverables.length >= 5) {
      toast.error('Maximum 5 video entries allowed');
      return;
    }
    setVideoDeliverables([...videoDeliverables, { title: '', driveLink: '' }]);
  };

  const removeVideoEntry = (index: number) => {
    if (videoDeliverables.length === 1) {
      toast.error('At least one video entry is required');
      return;
    }
    setVideoDeliverables(videoDeliverables.filter((_, i) => i !== index));
  };

  const updateVideoEntry = (index: number, field: 'title' | 'driveLink', value: string) => {
    const updated = [...videoDeliverables];
    updated[index] = { ...updated[index], [field]: value };
    setVideoDeliverables(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate at least one complete entry
    const validEntries = videoDeliverables.filter(v => v.title.trim() && v.driveLink.trim());
    if (validEntries.length === 0) {
      toast.error('Please add at least one video with title and link');
      return;
    }

    setIsSubmitting(true);

    try {
      const deliverables: VideoDeliverable[] = validEntries.map((v, index) => ({
        id: `${Date.now()}-${index}`,
        title: v.title.trim(),
        driveLink: v.driveLink.trim(),
      }));

      addEditorTask({
        editorId: user?.id || '',
        editorName: user?.name || '',
        submissionDate,
        videoDeliverables: deliverables,
        remarks: remarks.trim(),
        managerRemarks: '',
        adminRemarks: '',
        status: 'pending',
      });

      toast.success('Video deliverables submitted successfully!');
      navigate('/editor-tasks');
    } catch (error) {
      toast.error('Failed to submit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Submit Video Deliverables</h1>
          <p className="text-muted-foreground mt-1">Add your completed video work with drive links</p>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Video className="h-5 w-5 text-primary" />
                Video Submission Form
              </CardTitle>
              <CardDescription>You can add up to 5 video entries per submission</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Submission Date */}
              <div className="space-y-2">
                <Label htmlFor="submissionDate">Submission Date</Label>
                <Input
                  id="submissionDate"
                  type="date"
                  value={submissionDate}
                  onChange={(e) => setSubmissionDate(e.target.value)}
                  required
                  className="max-w-xs"
                />
              </div>

              {/* Video Entries */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">Video Entries ({videoDeliverables.length}/5)</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addVideoEntry}
                    disabled={videoDeliverables.length >= 5}
                    className="gap-1"
                  >
                    <Plus className="h-4 w-4" />
                    Add Entry
                  </Button>
                </div>

                <div className="space-y-4">
                  {videoDeliverables.map((entry, index) => (
                    <Card key={index} className="bg-muted/30 border-dashed">
                      <CardContent className="pt-4">
                        <div className="flex items-start gap-4">
                          <div className="flex-1 grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                              <Label htmlFor={`title-${index}`} className="flex items-center gap-1">
                                <span className="bg-primary/10 text-primary text-xs font-medium px-2 py-0.5 rounded">
                                  Sheet {index + 1}
                                </span>
                                Video Title
                              </Label>
                              <Input
                                id={`title-${index}`}
                                placeholder="Enter video title/name"
                                value={entry.title}
                                onChange={(e) => updateVideoEntry(index, 'title', e.target.value)}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor={`link-${index}`} className="flex items-center gap-1">
                                <Link2 className="h-3 w-3" />
                                Final Video Link
                              </Label>
                              <Input
                                id={`link-${index}`}
                                placeholder="Paste Google Drive link"
                                value={entry.driveLink}
                                onChange={(e) => updateVideoEntry(index, 'driveLink', e.target.value)}
                              />
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeVideoEntry(index)}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10 mt-6"
                            disabled={videoDeliverables.length === 1}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Remarks */}
              <div className="space-y-2">
                <Label htmlFor="remarks">Additional Remarks (Optional)</Label>
                <Textarea
                  id="remarks"
                  placeholder="Any additional notes about your work..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Submit Button */}
              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(-1)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="gap-2">
                  {isSubmitting ? 'Submitting...' : 'Submit Deliverables'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default EditorTaskEntry;
