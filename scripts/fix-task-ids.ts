import "dotenv/config.js"
import { MongoClient } from "mongodb"

const mongoUri = process.env.MONGODB_URI
if (!mongoUri) {
  console.error("MONGODB_URI is not set!")
  process.exit(1)
}

async function fixTaskIds() {
  const client = new MongoClient(mongoUri)

  try {
    await client.connect()
    const db = client.db("office_management")
    const tasksCollection = db.collection("tasks")

    console.log("[v0] Fetching all tasks...")
    const tasks = await tasksCollection.find({}).toArray()

    console.log(`[v0] Found ${tasks.length} tasks`)

    for (const task of tasks) {
      const idStr = task._id.toString()

      // Check if ID is a valid MongoDB ObjectId (24 hex characters)
      if (idStr.length !== 24 || !/^[0-9a-f]{24}$/.test(idStr)) {
        console.log(`[v0] Deleting task with invalid ID: ${idStr}`)
        await tasksCollection.deleteOne({ _id: task._id })
      }
    }

    console.log("[v0] ✓ Task cleanup completed!")
  } catch (error) {
    console.error("[v0] ✗ Error:", error)
  } finally {
    await client.close()
  }
}

fixTaskIds()
