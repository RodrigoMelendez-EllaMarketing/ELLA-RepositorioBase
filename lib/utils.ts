import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateThumbnailUrl(videoUrl: string): string {
  // Generate a thumbnail URL from video URL
  // This is a placeholder implementation - you might want to use a service like Cloudinary
  if (!videoUrl) return "/placeholder.svg?height=200&width=300&text=Video+Thumbnail"

  // For now, return a placeholder thumbnail
  // In production, you'd generate actual thumbnails from the video
  return "/placeholder.svg?height=200&width=300&text=Video+Thumbnail"
}
