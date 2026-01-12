import supabase from "@/lib/supabase-client"
import { readFileSync } from "fs"
import { join } from "path"

export async function executeMigration(migrationFile: string) {
  try {
    console.log(`Reading migration file: ${migrationFile}`)

    // Read the SQL file from the scripts directory
    const migrationPath = join(process.cwd(), "scripts", migrationFile)
    const sqlContent = readFileSync(migrationPath, "utf8")

    console.log(`Executing SQL: ${sqlContent.substring(0, 200)}...`)

    // Execute the SQL
    const { data, error } = await supabase.rpc("exec_sql", { sql_query: sqlContent })

    if (error) {
      console.error("Migration error:", error)
      return { success: false, error: error.message }
    }

    console.log("Migration executed successfully")
    return { success: true, details: data }
  } catch (error) {
    console.error("Error reading or executing migration:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    }
  }
}
