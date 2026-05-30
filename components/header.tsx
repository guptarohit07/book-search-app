import { ThemeToggle } from "./theme-toggle"

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-xl font-bold text-foreground">LunaScout</h1>
            <p className="text-xs text-muted-foreground hidden sm:block">Your compass in the world of stories.</p>
          </div>
        </div>
        <ThemeToggle />
      </div>
    </header>
  )
}
