import { writeFile } from "fs/promises"
import { type NextRequest, NextResponse } from "next/server"
import path from "path"

export const maxDuration = 60 // Changed from 300 to 60 (maximum allowed)

export async function POST(request: NextRequest) {
  try {
    const data = await request.formData()
    const file: File | null = data.get("file") as unknown as File

    if (!file) {
      return NextResponse.json({ success: false, message: "No file received" })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Determine the destination directory (e.g., 'public/uploads')
    const uploadDir = path.join(process.cwd(), "public/uploads")

    // Ensure the directory exists (you might need to create it if it doesn't)
    // You can use fs.mkdirSync(uploadDir, { recursive: true }); if needed

    // Generate a unique filename (e.g., using a timestamp or UUID)
    const timestamp = Date.now()
    const filename = `${timestamp}-${file.name}`
    const filePath = path.join(uploadDir, filename)

    // Write the file to the filesystem
    await writeFile(filePath, buffer)

    console.log(`File saved to ${filePath}`)

    // Return a success response with the file URL
    const fileUrl = `/uploads/${filename}` // Adjust the URL as needed
    return NextResponse.json({ success: true, fileUrl: fileUrl })
  } catch (error) {
    console.error("Error uploading file:", error)
    return NextResponse.json({ success: false, message: "Error uploading file" })
  }
}
