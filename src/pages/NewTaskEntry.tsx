import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useTasks } from '@/contexts/TaskContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function NewTaskEntry() {
  const { user } = useAuth();
  const { addTask } = useTasks();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    checkInTime: '09:00',
    checkOutTime: '18:00',
    projectName: '',
    workDone: '',
    researchDone: '',
    employeeRemarks: '',
  });

  const [workingHours, setWorkingHours] = useState(0);

  // Calculate working hours
  useEffect(() => {
    if (formData.checkInTime && formData.checkOutTime) {
      const [inHour, inMin] = formData.checkInTime.split(':').map(Number);
      const [outHour, outMin] = formData.checkOutTime.split(':').map(Number);
      
      const inMinutes = inHour * 60 + inMin;
      const outMinutes = outHour * 60 + outMin;
      
      const diffMinutes = outMinutes - inMinutes;
      const hours = Math.max(0, Math.round(diffMinutes / 60 * 10) / 10);
      
      setWorkingHours(hours);
    }
  }, [formData.checkInTime, formData.checkOutTime]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) return;

    addTask({
      employeeId: user.id,
      employeeName: user.name,
      date: formData.date,
      checkInTime: formData.checkInTime,
      checkOutTime: formData.checkOutTime,
      projectName: formData.projectName,
      workingHours,
      workDone: formData.workDone,
      researchDone: formData.researchDone || 'None',
      employeeRemarks: formData.employeeRemarks,
      managerRemarks: '',
      adminRemarks: '',
      status: 'pending',
    });

    toast.success('Task entry submitted successfully!');
    navigate('/dashboard');
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto animate-fade-in">
        <Card>
          <CardHeader>
            <CardTitle>New Daily Task Entry</CardTitle>
            <CardDescription>Record your work for the day</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Date and Time Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleChange('date', e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="checkInTime">Check-in Time</Label>
                  <Input
                    id="checkInTime"
                    type="time"
                    value={formData.checkInTime}
                    onChange={(e) => handleChange('checkInTime', e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="checkOutTime">Check-out Time</Label>
                  <Input
                    id="checkOutTime"
                    type="time"
                    value={formData.checkOutTime}
                    onChange={(e) => handleChange('checkOutTime', e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Working Hours Display */}
              <div className="p-4 bg-secondary/50 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">Working Hours (Auto-calculated)</span>
                  <span className="text-2xl font-bold text-primary">{workingHours}h</span>
                </div>
              </div>

              {/* Project Name */}
              <div className="space-y-2">
                <Label htmlFor="projectName">Project Name</Label>
                <Input
                  id="projectName"
                  placeholder="e.g., Project Alpha"
                  value={formData.projectName}
                  onChange={(e) => handleChange('projectName', e.target.value)}
                  required
                />
              </div>

              {/* Work Done */}
              <div className="space-y-2">
                <Label htmlFor="workDone">Today's Work Done</Label>
                <Textarea
                  id="workDone"
                  placeholder="Describe the tasks you completed today..."
                  value={formData.workDone}
                  onChange={(e) => handleChange('workDone', e.target.value)}
                  rows={4}
                  required
                />
              </div>

              {/* Research Done */}
              <div className="space-y-2">
                <Label htmlFor="researchDone">Research Done (if any)</Label>
                <Textarea
                  id="researchDone"
                  placeholder="Any research or learning activities..."
                  value={formData.researchDone}
                  onChange={(e) => handleChange('researchDone', e.target.value)}
                  rows={3}
                />
              </div>

              {/* Employee Remarks */}
              <div className="space-y-2">
                <Label htmlFor="employeeRemarks">Your Remarks</Label>
                <Textarea
                  id="employeeRemarks"
                  placeholder="Any additional notes or comments..."
                  value={formData.employeeRemarks}
                  onChange={(e) => handleChange('employeeRemarks', e.target.value)}
                  rows={2}
                />
              </div>

              {/* Submit Button */}
              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/dashboard')}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  Submit Entry
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
