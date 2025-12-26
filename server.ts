import "dotenv/config.js"
import express from "express"
import { MongoClient, type Db, type Collection, ObjectId } from "mongodb"
import bcryptjs from "bcryptjs"
import { fileURLToPath } from "url"
import { dirname } from "path"
import { readFileSync } from "fs"
import { join } from "path"

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const envPath = join(__dirname, ".env.local")

try {
  const envContent = readFileSync(envPath, "utf-8")
  envContent.split("\n").forEach((line) => {
    const trimmed = line.trim()
    if (trimmed && !trimmed.startsWith("#")) {
      const [key, ...valueParts] = trimmed.split("=")
      const value = valueParts.join("=")
      if (key && value) {
        process.env[key] = value
      }
    }
  })
  console.log("[v0] ✓ Loaded environment variables from .env.local")
} catch (err) {
  console.warn("[v0] ⚠ .env.local not found, using system environment variables")
}

const app = express()
const PORT = process.env.PORT || 5000

const mongoUri = process.env.MONGODB_URI
console.log("[v0] Checking MongoDB URI...", mongoUri ? `✓ Set (${mongoUri.substring(0, 30)}...)` : "✗ NOT SET")

if (!mongoUri) {
  console.error("[v0] ✗ FATAL: MONGODB_URI is not set!")
  console.error("[v0] Please check your .env.local file has: MONGODB_URI=your_connection_string")
  process.exit(1)
}

// Middleware
app.use(express.json())
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "http://localhost:8080")
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept")
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
  if (req.method === "OPTIONS") {
    return res.sendStatus(200)
  }
  next()
})

function formatUser(user: any) {
  if (!user) return null
  const { password, _id, ...rest } = user
  return { ...rest, id: _id?.toString() }
}

function formatTask(task: any) {
  if (!task) return null
  const { _id, ...rest } = task
  return { ...rest, id: _id?.toString() }
}

// MongoDB connection
let db: Db
let usersCollection: Collection
let tasksCollection: Collection
let editorTasksCollection: Collection

const client = new MongoClient(mongoUri)

async function connectDB() {
  try {
    console.log("[v0] Connecting to MongoDB...")
    await client.connect()
    console.log("[v0] ✓ Connected to MongoDB")

    db = client.db("office_management")
    usersCollection = db.collection("users")
    tasksCollection = db.collection("tasks")
    editorTasksCollection = db.collection("editorTasks")

    // Create indexes
    await usersCollection.createIndex({ email: 1 }, { unique: true })
    await tasksCollection.createIndex({ employeeId: 1, date: -1 })
    await editorTasksCollection.createIndex({ editorId: 1, submissionDate: -1 })

    console.log("[v0] ✓ Database collections initialized")
    return true
  } catch (error) {
    console.error("[v0] ✗ MongoDB connection failed:", error instanceof Error ? error.message : error)
    return false
  }
}

// Initialize seed data
async function seedDatabase() {
  try {
    const userCount = await usersCollection.countDocuments()

    if (userCount === 0) {
      console.log("[v0] Seeding database with initial users...")

      const users = [
        {
          email: "admin@company.com",
          password: await bcryptjs.hash("admin123", 10),
          name: "Admin User",
          role: "admin",
          createdAt: new Date(),
        },
        {
          email: "manager@company.com",
          password: await bcryptjs.hash("manager123", 10),
          name: "John Manager",
          role: "manager",
          createdAt: new Date(),
        },
        {
          email: "employee@company.com",
          password: await bcryptjs.hash("employee123", 10),
          name: "Jane Employee",
          role: "employee",
          createdAt: new Date(),
        },
        {
          email: "mike@company.com",
          password: await bcryptjs.hash("mike123", 10),
          name: "Mike Developer",
          role: "employee",
          createdAt: new Date(),
        },
        {
          email: "sarah@company.com",
          password: await bcryptjs.hash("sarah123", 10),
          name: "Sarah Designer",
          role: "employee",
          createdAt: new Date(),
        },
        {
          email: "editor@company.com",
          password: await bcryptjs.hash("editor123", 10),
          name: "Alex Editor",
          role: "editor",
          createdAt: new Date(),
        },
      ]

      await usersCollection.insertMany(users)
      console.log("[v0] ✓ Users seeded successfully")
    } else {
      console.log(`[v0] Database already has ${userCount} users, skipping seed`)
    }
  } catch (error) {
    console.error("[v0] ✗ Error seeding database:", error instanceof Error ? error.message : error)
  }
}

// Routes

// Auth Routes
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await usersCollection.findOne({ email })
    if (!user) {
      return res.status(401).json({ success: false, error: "Invalid email or password" })
    }

    const isPasswordValid = await bcryptjs.compare(password, user.password)
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, error: "Invalid email or password" })
    }

    res.json({ success: true, user: formatUser(user) })
  } catch (error) {
    console.error("[v0] Login error:", error)
    res.status(500).json({ success: false, error: "Server error" })
  }
})

// Users Routes
app.get("/api/users", async (req, res) => {
  try {
    const users = await usersCollection.find({}).toArray()
    const formattedUsers = users.map(formatUser)
    res.json(formattedUsers)
  } catch (error) {
    console.error("[v0] Get users error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

app.post("/api/users", async (req, res) => {
  try {
    const { email, password, name, role, managerId } = req.body

    const existingUser = await usersCollection.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ error: "Email already exists" })
    }

    const hashedPassword = await bcryptjs.hash(password, 10)

    const result = await usersCollection.insertOne({
      email,
      password: hashedPassword,
      name,
      role,
      managerId: managerId || null,
      createdAt: new Date(),
    })

    res.json({ id: result.insertedId.toString(), email, name, role, managerId, createdAt: new Date() })
  } catch (error) {
    console.error("[v0] Create user error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

app.put("/api/users/:id", async (req, res) => {
  try {
    const { id } = req.params
    const updates = req.body

    if (!id || id.length !== 24) {
      return res.status(400).json({ error: "Invalid user ID format" })
    }

    const result = await usersCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updates },
      { returnDocument: "after" },
    )

    if (!result.value) {
      return res.status(404).json({ error: "User not found" })
    }

    res.json(formatUser(result.value))
  } catch (error) {
    console.error("[v0] Update user error:", error instanceof Error ? error.message : error)
    res.status(500).json({ error: "Server error" })
  }
})

app.delete("/api/users/:id", async (req, res) => {
  try {
    const { id } = req.params

    const result = await usersCollection.deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "User not found" })
    }

    res.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete user error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Tasks Routes
app.get("/api/tasks", async (req, res) => {
  try {
    const tasks = await tasksCollection.find({}).sort({ date: -1 }).toArray()
    const formattedTasks = tasks.map(formatTask)
    res.json(formattedTasks)
  } catch (error) {
    console.error("[v0] Get tasks error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

app.post("/api/tasks", async (req, res) => {
  try {
    const taskData = req.body

    const result = await tasksCollection.insertOne({
      ...taskData,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    res.json({ ...taskData, id: result.insertedId.toString(), createdAt: new Date(), updatedAt: new Date() })
  } catch (error) {
    console.error("[v0] Create task error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

app.put("/api/tasks/:id", async (req, res) => {
  try {
    const { id } = req.params
    const updates = req.body

    if (!id || id.length !== 24) {
      console.log("[v0] Invalid task ID format:", id)
      return res.status(400).json({ error: "Invalid task ID format" })
    }

    const result = await tasksCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { ...updates, updatedAt: new Date() } },
      { returnDocument: "after" },
    )

    if (!result.value) {
      return res.status(404).json({ error: "Task not found" })
    }

    res.json(formatTask(result.value))
  } catch (error) {
    console.error("[v0] Update task error:", error instanceof Error ? error.message : error)
    res.status(500).json({ error: "Server error" })
  }
})

app.delete("/api/tasks/:id", async (req, res) => {
  try {
    const { id } = req.params

    if (!id || id.length !== 24) {
      return res.status(400).json({ error: "Invalid task ID format" })
    }

    const result = await tasksCollection.deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Task not found" })
    }

    res.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete task error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Editor Tasks Routes
app.get("/api/editor-tasks", async (req, res) => {
  try {
    const editorTasks = await editorTasksCollection.find({}).sort({ submissionDate: -1 }).toArray()
    const formattedTasks = editorTasks.map(formatTask)
    res.json(formattedTasks)
  } catch (error) {
    console.error("[v0] Get editor tasks error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

app.post("/api/editor-tasks", async (req, res) => {
  try {
    const taskData = req.body

    const result = await editorTasksCollection.insertOne({
      ...taskData,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    res.json({ ...taskData, id: result.insertedId.toString(), createdAt: new Date(), updatedAt: new Date() })
  } catch (error) {
    console.error("[v0] Create editor task error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

app.put("/api/editor-tasks/:id", async (req, res) => {
  try {
    const { id } = req.params
    const updates = req.body

    if (!id || id.length !== 24) {
      return res.status(400).json({ error: "Invalid editor task ID format" })
    }

    const result = await editorTasksCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { ...updates, updatedAt: new Date() } },
      { returnDocument: "after" },
    )

    if (!result.value) {
      return res.status(404).json({ error: "Editor task not found" })
    }

    res.json(formatTask(result.value))
  } catch (error) {
    console.error("[v0] Update editor task error:", error instanceof Error ? error.message : error)
    res.status(500).json({ error: "Server error" })
  }
})

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" })
})

async function startServer() {
  try {
    const connected = await connectDB()
    if (!connected) {
      console.error("[v0] ✗ Failed to connect to MongoDB. Server will not start.")
      process.exit(1)
    }

    await seedDatabase()

    app.listen(PORT, () => {
      console.log(`[v0] ✓ Server running on http://localhost:${PORT}`)
      console.log(`[v0] ✓ Frontend should be running on http://localhost:8080`)
    })
  } catch (error) {
    console.error("[v0] ✗ Fatal startup error:", error instanceof Error ? error.message : error)
    process.exit(1)
  }
}

startServer()
