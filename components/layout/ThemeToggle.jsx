'use client'
import useThemeStore from '@/store/useThemeStore'

export function ThemeToggle() {
  const { theme, toggleTheme } = useThemeStore()
  const isDark = theme === 'dark'

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="relative w-14 h-7 rounded-full transition-colors duration-300
        bg-zinc-200 dark:bg-zinc-700
        focus:outline-none focus:ring-2 focus:ring-zinc-400"
    >
      <span className={`
        absolute top-0.5 left-0.5 w-6 h-6 rounded-full
        flex items-center justify-center text-xs shadow-sm
        transition-transform duration-300
        bg-white dark:bg-zinc-900
        ${isDark ? 'translate-x-7' : 'translate-x-0'}
      `}>
        {isDark ? '🌙' : '☀️'}
      </span>
    </button>
  )
}