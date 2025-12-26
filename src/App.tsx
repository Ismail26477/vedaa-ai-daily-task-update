import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { TaskProvider } from "@/contexts/TaskContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

import Index from "./pages/Index";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import NewTaskEntry from "./pages/NewTaskEntry";
import MyTasks from "./pages/MyTasks";
import TeamTasks from "./pages/TeamTasks";
import AllTasks from "./pages/AllTasks";
import UserManagement from "./pages/UserManagement";
import EditorTaskEntry from "./pages/EditorTaskEntry";
import EditorTasks from "./pages/EditorTasks";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TaskProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<LoginPage />} />
              
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/new-task"
                element={
                  <ProtectedRoute allowedRoles={['employee']}>
                    <NewTaskEntry />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/my-tasks"
                element={
                  <ProtectedRoute allowedRoles={['employee']}>
                    <MyTasks />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/team-tasks"
                element={
                  <ProtectedRoute allowedRoles={['manager']}>
                    <TeamTasks />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/tasks"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AllTasks />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/users"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <UserManagement />
                  </ProtectedRoute>
                }
              />

              {/* Editor Routes */}
              <Route
                path="/editor-new-entry"
                element={
                  <ProtectedRoute allowedRoles={['editor']}>
                    <EditorTaskEntry />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/editor-tasks"
                element={
                  <ProtectedRoute allowedRoles={['editor']}>
                    <EditorTasks />
                  </ProtectedRoute>
                }
              />
              
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </TaskProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
