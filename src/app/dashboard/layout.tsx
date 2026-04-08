import { ReactNode } from 'react'
import Link from 'next/link'
import { CalendarDays, LayoutDashboard, Settings, LogOut, Users } from 'lucide-react'
import { logout } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-muted/40">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-r bg-background shrink-0">
        <div className="flex h-14 items-center border-b px-4 lg:h-16">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            <span className="text-xl">⚽️ Office Turf</span>
          </Link>
        </div>
        <nav className="flex-1 overflow-auto py-4">
          <ul className="grid gap-1 px-2 text-sm font-medium">
            <li>
              <Link href="/dashboard" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-muted">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
            </li>
            <li>
              <Link href="/dashboard/sessions" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-muted">
                <CalendarDays className="h-4 w-4" />
                Sessions
              </Link>
            </li>
            <li>
              <Link href="/dashboard/players" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-muted">
                <Users className="h-4 w-4" />
                Players
              </Link>
            </li>
          </ul>
        </nav>
        <div className="mt-auto border-t p-4">
          <form action={logout}>
            <Button variant="outline" className="w-full gap-2" type="submit">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </form>
        </div>
      </aside>
      
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
