'use client'

import { useEffect, type ReactNode } from 'react'
import toast from 'react-hot-toast'

interface ExamProtectionProps {
  children: ReactNode
}

export function ExamProtection({ children }: ExamProtectionProps) {
  useEffect(() => {
    // Disable right-click context menu
    const preventContextMenu = (e: MouseEvent) => e.preventDefault()

    // Disable copy/paste/cut/drag
    const preventCopy = (e: ClipboardEvent) => {
      e.preventDefault()
      toast('Content copying is disabled during exam', { icon: '🔒' })
    }

    // Disable text selection via keyboard
    const preventKeyboard = (e: KeyboardEvent) => {
      // Block developer tools shortcuts
      if (
        (e.ctrlKey && e.shiftKey && ['I', 'J', 'C', 'U'].includes(e.key)) ||
        e.key === 'F12' ||
        (e.ctrlKey && e.key === 'u') ||
        (e.ctrlKey && e.key === 's') ||
        (e.ctrlKey && e.key === 'p') ||
        (e.ctrlKey && e.key === 'a') ||
        (e.metaKey && e.key === 'p')
      ) {
        e.preventDefault()
        return false
      }

      // Block PrintScreen
      if (e.key === 'PrintScreen') {
        e.preventDefault()
        toast('Screenshots are not allowed during exam', { icon: '🔒' })
        return false
      }
    }

    // Tab visibility warning
    const handleVisibilityChange = () => {
      if (document.hidden) {
        toast('Warning: Do not switch tabs during the exam!', {
          icon: '⚠️',
          duration: 4000,
        })
      }
    }

    // Disable drag
    const preventDrag = (e: DragEvent) => e.preventDefault()

    // Disable print
    const preventPrint = () => {
      toast('Printing is not allowed during exam', { icon: '🔒' })
    }

    document.addEventListener('contextmenu', preventContextMenu)
    document.addEventListener('copy', preventCopy)
    document.addEventListener('cut', preventCopy)
    document.addEventListener('paste', preventCopy)
    document.addEventListener('keydown', preventKeyboard)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    document.addEventListener('dragstart', preventDrag)
    window.addEventListener('beforeprint', preventPrint)

    // CSS-level protection
    document.body.style.userSelect = 'none'
    document.body.style.webkitUserSelect = 'none'

    return () => {
      document.removeEventListener('contextmenu', preventContextMenu)
      document.removeEventListener('copy', preventCopy)
      document.removeEventListener('cut', preventCopy)
      document.removeEventListener('paste', preventCopy)
      document.removeEventListener('keydown', preventKeyboard)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      document.removeEventListener('dragstart', preventDrag)
      window.removeEventListener('beforeprint', preventPrint)
      document.body.style.userSelect = ''
      document.body.style.webkitUserSelect = ''
    }
  }, [])

  return (
    <div className="no-select">
      {children}
    </div>
  )
}
