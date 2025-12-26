"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { DailyTask, User, EditorTask } from "@/types"
import { tasksAPI, usersAPI, editorTasksAPI } from "@/lib/api"
import { toast } from "@/components/ui/sonner"

interface TaskContextType {
  tasks: DailyTask[]
  editorTasks: EditorTask[]
  users: User[]
  isLoading: boolean
  addTask: (task: Omit<DailyTask, "id" | "createdAt" | "updatedAt">) => Promise<void>
  updateTask: (id: string, updates: Partial<DailyTask>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  addEditorTask: (task: Omit<EditorTask, "id" | "createdAt" | "updatedAt">) => Promise<void>
  updateEditorTask: (id: string, updates: Partial<EditorTask>) => Promise<void>
  addUser: (user: Omit<User, "id" | "createdAt">) => Promise<void>
  updateUser: (id: string, updates: Partial<User>) => Promise<void>
  deleteUser: (id: string) => Promise<void>
  getTasksByEmployee: (employeeId: string) => DailyTask[]
  getTasksByManager: (managerId: string) => DailyTask[]
  getEmployeesByManager: (managerId: string) => User[]
  getEditorTasksByManager: (managerId: string) => EditorTask[]
  refreshData: () => Promise<void>
}

const TaskContext = createContext<TaskContextType | undefined>(undefined)

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<DailyTask[]>([])
  const [editorTasks, setEditorTasks] = useState<EditorTask[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    refreshData()
  }, [])

  const refreshData = async () => {
    setIsLoading(true)
    try {
      const [tasksResponse, usersResponse, editorTasksResponse] = await Promise.all([
        tasksAPI.getAll(),
        usersAPI.getAll(),
        editorTasksAPI.getAll(),
      ])

      setTasks(tasksResponse.data)
      setUsers(usersResponse.data)
      setEditorTasks(editorTasksResponse.data)
    } catch (error) {
      console.error("[v0] Error fetching data:", error)
      toast.error("Failed to load data from server")
    } finally {
      setIsLoading(false)
    }
  }

  const addTask = async (task: Omit<DailyTask, "id" | "createdAt" | "updatedAt">) => {
    try {
      const response = await tasksAPI.create(task)
      setTasks((prev) => [response.data, ...prev])
      toast.success("Task created successfully")
    } catch (error) {
      console.error("[v0] Error adding task:", error)
      toast.error("Failed to create task")
    }
  }

  const updateTask = async (id: string, updates: Partial<DailyTask>) => {
    try {
      const response = await tasksAPI.update(id, updates)
      setTasks((prev) => prev.map((task) => (task.id === id ? response.data : task)))
      toast.success("Task updated successfully")
    } catch (error) {
      console.error("[v0] Error updating task:", error)
      toast.error("Failed to update task")
    }
  }

  const deleteTask = async (id: string) => {
    try {
      await tasksAPI.delete(id)
      setTasks((prev) => prev.filter((task) => task.id !== id))
      toast.success("Task deleted successfully")
    } catch (error) {
      console.error("[v0] Error deleting task:", error)
      toast.error("Failed to delete task")
    }
  }

  const addEditorTask = async (task: Omit<EditorTask, "id" | "createdAt" | "updatedAt">) => {
    try {
      const response = await editorTasksAPI.create(task)
      setEditorTasks((prev) => [response.data, ...prev])
      toast.success("Editor task created successfully")
    } catch (error) {
      console.error("[v0] Error adding editor task:", error)
      toast.error("Failed to create editor task")
    }
  }

  const updateEditorTask = async (id: string, updates: Partial<EditorTask>) => {
    try {
      const response = await editorTasksAPI.update(id, updates)
      setEditorTasks((prev) => prev.map((task) => (task.id === id ? response.data : task)))
      toast.success("Editor task updated successfully")
    } catch (error) {
      console.error("[v0] Error updating editor task:", error)
      toast.error("Failed to update editor task")
    }
  }

  const addUser = async (user: Omit<User, "id" | "createdAt">) => {
    try {
      const response = await usersAPI.create(user)
      setUsers((prev) => [...prev, response.data])
      toast.success("User created successfully")
    } catch (error) {
      console.error("[v0] Error adding user:", error)
      toast.error("Failed to create user")
    }
  }

  const updateUser = async (id: string, updates: Partial<User>) => {
    try {
      const response = await usersAPI.update(id, updates)
      setUsers((prev) => prev.map((user) => (user.id === id ? response.data : user)))
      toast.success("User updated successfully")
    } catch (error) {
      console.error("[v0] Error updating user:", error)
      toast.error("Failed to update user")
    }
  }

  const deleteUser = async (id: string) => {
    try {
      await usersAPI.delete(id)
      setUsers((prev) => prev.filter((user) => user.id !== id))
      toast.success("User deleted successfully")
    } catch (error) {
      console.error("[v0] Error deleting user:", error)
      toast.error("Failed to delete user")
    }
  }

  const getTasksByEmployee = (employeeId: string) => {
    return tasks.filter((task) => task.employeeId === employeeId)
  }

  const getTasksByManager = (managerId: string) => {
    const employeeIds = users.filter((u) => u.role === "employee" && u.managerId === managerId).map((u) => u.id)
    return tasks.filter((task) => employeeIds.includes(task.employeeId))
  }

  const getEmployeesByManager = (managerId: string) => {
    return users.filter((u) => (u.role === "employee" || u.role === "editor") && u.managerId === managerId)
  }

  const getEditorTasksByManager = (managerId: string) => {
    const editorIds = users.filter((u) => u.role === "editor" && u.managerId === managerId).map((u) => u.id)
    return editorTasks.filter((task) => editorIds.includes(task.editorId))
  }

  return (
    <TaskContext.Provider
      value={{
        tasks,
        editorTasks,
        users,
        isLoading,
        addTask,
        updateTask,
        deleteTask,
        addEditorTask,
        updateEditorTask,
        addUser,
        updateUser,
        deleteUser,
        getTasksByEmployee,
        getTasksByManager,
        getEmployeesByManager,
        getEditorTasksByManager,
        refreshData,
      }}
    >
      {children}
    </TaskContext.Provider>
  )
}

export function useTasks() {
  const context = useContext(TaskContext)
  if (context === undefined) {
    throw new Error("useTasks must be used within a TaskProvider")
  }
  return context
}
