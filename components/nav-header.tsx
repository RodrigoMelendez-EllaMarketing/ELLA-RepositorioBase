"use client"

import { useState } from "react"
import Link from "next/link"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { UserNav } from "@/components/user-nav"
import { ThemeToggle } from "@/components/theme-toggle"
import { Input } from "@/components/ui/input"
import { useUserStore } from "@/lib/store/user-store"
import { getUserVideosWithOptions } from "@/lib/services/video-service"
import { useRouter } from "next/navigation"
import { useEffect, useRef } from "react"

// Función auxiliar para obtener el label del tipo de video
const getTypeLabel = (type: string) => {
  switch (type) {
    case "general":
      return "Video General"
    case "podcast":
      return "Video Podcast"
    case "guion_narrativo":
      return "Video Guión Narrativo"
    case "noticias":
      return "Automatización Noticias"
    default:
      return type
  }
}

export function NavHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [searchResults, setSearchResults] = useState([])
  const [showDropdown, setShowDropdown] = useState(false)
  const { user } = useUserStore()
  const router = useRouter()
  const inputRef = useRef(null)
  const dropdownRef = useRef(null)

  useEffect(() => {
    if (searchTerm.length > 0 && user?.id) {
      getUserVideosWithOptions(user.id).then(res => {
        if (res.success && res.videos) {
          const filtered = res.videos.filter((v) => v.title.toLowerCase().includes(searchTerm.toLowerCase()))
          setSearchResults(filtered)
        } else {
          setSearchResults([])
        }
      })
      setShowDropdown(true)
    } else {
      setSearchResults([])
      setShowDropdown(false)
    }
  }, [searchTerm, user])

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        inputRef.current &&
        !inputRef.current.contains(event.target)
      ) {
        setShowDropdown(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const handleResultClick = (id) => {
    setShowDropdown(false)
    setSearchTerm("")
    router.push(`/video/${id}`)
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 hidden md:flex">
          <Link className="mr-6 flex items-center space-x-2" href="/">
            <span className="hidden font-bold sm:inline-block">TikTok Viral Generator</span>
          </Link>
          <nav className="flex items-center space-x-6 text-sm font-medium">
            <Link className="transition-colors hover:text-foreground/80 text-foreground/60" href="/quiz">
              Video General
            </Link>
            <Link
              className="transition-colors hover:text-foreground/80 text-foreground/60"
              href="/video-guion-narrativo"
            >
              Video Guión Narrativo
            </Link>
            <Link className="transition-colors hover:text-foreground/80 text-foreground/60" href="/video-podcast">
              Video Podcast
            </Link>
            <Link
              className="transition-colors hover:text-foreground/80 text-foreground/60"
              href="/automatizacion-noticias"
              onClick={() => setIsMenuOpen(false)}
            >
              Notas Automatizadas
            </Link>
            <Link
              className="transition-colors hover:text-foreground/80 text-foreground/60"
              href="/unir-videos"
            >
              Unir Videos
            </Link>
            <Link
              className="transition-colors hover:text-foreground/80 text-foreground/60"
              href="/video-directo"
            >
              Video Directo
            </Link>
          </nav>
        </div>
        <Button
          className="inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:text-accent-foreground h-9 py-2 mr-2 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden"
          type="button"
          aria-haspopup="dialog"
          aria-expanded={isMenuOpen}
          aria-controls="radix-:R16u6la:"
          data-state={isMenuOpen ? "open" : "closed"}
          onClick={toggleMenu}
        >
          {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          <span className="sr-only">Toggle Menu</span>
        </Button>
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none relative">
            <Input
              ref={inputRef}
              type="text"
              placeholder="Buscar videos..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              onFocus={() => { if (searchResults.length > 0) setShowDropdown(true) }}
              className="h-8 w-full md:w-40 lg:w-64 text-sm"
            />
            {showDropdown && searchResults.length > 0 && (
              <div ref={dropdownRef} className="absolute z-50 mt-1 w-full max-h-60 overflow-y-auto bg-background border border-border rounded-md shadow-lg">
                {searchResults.map(video => (
                  <div
                    key={video.id}
                    className="px-4 py-3 cursor-pointer hover:bg-accent text-sm border-b border-border last:border-b-0"
                    onClick={() => handleResultClick(video.id)}
                  >
                    <div className="font-medium text-foreground">{video.title}</div>
                    <div className="text-xs text-muted-foreground mt-1">{getTypeLabel(video.type)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <nav className="flex items-center space-x-2">
            <ThemeToggle />
            <UserNav />
          </nav>
        </div>
      </div>
      {isMenuOpen && (
        <div className="border-b md:hidden">
          <nav className="flex flex-col space-y-3 p-4">
            <Link
              className="transition-colors hover:text-foreground/80 text-foreground/60"
              href="/quiz"
              onClick={() => setIsMenuOpen(false)}
            >
              Video General
            </Link>
            <Link
              className="transition-colors hover:text-foreground/80 text-foreground/60"
              href="/video-guion-narrativo"
              onClick={() => setIsMenuOpen(false)}
            >
              Video Guión Narrativo
            </Link>
            <Link
              className="transition-colors hover:text-foreground/80 text-foreground/60"
              href="/video-podcast"
              onClick={() => setIsMenuOpen(false)}
            >
              Video Podcast
            </Link>
            <Link
              className="transition-colors hover:text-foreground/80 text-foreground/60"
              href="/automatizacion-noticias"
              onClick={() => setIsMenuOpen(false)}
            >
              Notas Automatizadas
            </Link>
            <Link
              className="transition-colors hover:text-foreground/80 text-foreground/60"
              href="/video-directo"
              onClick={() => setIsMenuOpen(false)}
            >
              Video Directo
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
