import { useState } from 'react';
import { useTasks } from '@/contexts/TaskContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { TaskTable } from '@/components/dashboard/TaskTable';
import { TaskDetailDialog } from '@/components/dashboard/TaskDetailDialog';
import { AddRemarkDialog } from '@/components/dashboard/AddRemarkDialog';
import { DailyTask } from '@/types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Download, Search } from 'lucide-react';
import { format } from 'date-fns';

export default function AllTasks() {
  const { tasks, users, deleteTask } = useTasks();
  const [selectedTask, setSelectedTask] = useState<DailyTask | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [remarkOpen, setRemarkOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    employeeId: '',
    projectName: '',
    dateFrom: '',
    dateTo: '',
  });

  const employees = users.filter(u => u.role === 'employee');
  const projects = [...new Set(tasks.map(t => t.projectName))];

  const filteredTasks = tasks.filter(task => {
    if (filters.search && !task.workDone.toLowerCase().includes(filters.search.toLowerCase()) &&
        !task.employeeName.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    if (filters.employeeId && filters.employeeId !== 'all' && task.employeeId !== filters.employeeId) {
      return false;
    }
    if (filters.projectName && filters.projectName !== 'all' && task.projectName !== filters.projectName) {
      return false;
    }
    if (filters.dateFrom && task.date < filters.dateFrom) {
      return false;
    }
    if (filters.dateTo && task.date > filters.dateTo) {
      return false;
    }
    return true;
  });

  const handleView = (task: DailyTask) => {
    setSelectedTask(task);
    setViewOpen(true);
  };

  const handleAddRemark = (task: DailyTask) => {
    setSelectedTask(task);
    setRemarkOpen(true);
  };

  const handleExport = () => {
    const headers = ['Date', 'Employee', 'Project', 'Check-in', 'Check-out', 'Hours', 'Work Done', 'Research', 'Status'];
    const rows = filteredTasks.map(task => [
      task.date,
      task.employeeName,
      task.projectName,
      task.checkInTime,
      task.checkOutTime,
      task.workingHours,
      `"${task.workDone.replace(/"/g, '""')}"`,
      `"${task.researchDone.replace(/"/g, '""')}"`,
      task.status,
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tasks_export_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      employeeId: '',
      projectName: '',
      dateFrom: '',
      dateTo: '',
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">All Task Entries</h1>
            <p className="text-muted-foreground">View and manage all employee tasks</p>
          </div>
          <Button onClick={handleExport} variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>

        {/* Filters */}
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="space-y-2">
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search tasks..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Employee</Label>
              <Select
                value={filters.employeeId || 'all'}
                onValueChange={(v) => setFilters(prev => ({ ...prev, employeeId: v === 'all' ? '' : v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All employees" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All employees</SelectItem>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Project</Label>
              <Select
                value={filters.projectName || 'all'}
                onValueChange={(v) => setFilters(prev => ({ ...prev, projectName: v === 'all' ? '' : v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All projects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All projects</SelectItem>
                  {projects.map((project) => (
                    <SelectItem key={project} value={project}>
                      {project}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>From Date</Label>
              <Input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => setFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label>To Date</Label>
              <Input
                type="date"
                value={filters.dateTo}
                onChange={(e) => setFilters(prev => ({ ...prev, dateTo: e.target.value }))}
              />
            </div>
          </div>

          <div className="flex justify-end mt-4">
            <Button variant="ghost" onClick={clearFilters}>
              Clear Filters
            </Button>
          </div>
        </div>

        {/* Results */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {filteredTasks.length} of {tasks.length} entries
          </p>
        </div>

        <TaskTable
          tasks={filteredTasks}
          onView={handleView}
          onAddRemark={handleAddRemark}
          onDelete={deleteTask}
        />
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
