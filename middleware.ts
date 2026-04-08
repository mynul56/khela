import { NextRequest, NextResponse } from 'next/server'
import { verifySession } from '@/lib/session'

const protectedRoutes = ['/dashboard', '/sessions', '/settings']
const publicRoutes = ['/login']

export default async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname
  const isProtectedRoute = protectedRoutes.some(p => path.startsWith(p))
  const isPublicRoute = publicRoutes.includes(path)

  const session = await verifySession()

  // Redirect to /login if the user is not authenticated and trying to access a protected route
  if (isProtectedRoute && !session.isAuth) {
    return NextResponse.redirect(new URL('/login', req.nextUrl))
  }

  // Redirect to /dashboard if the user is authenticated and trying to access a public route like /login
  if (isPublicRoute && session.isAuth) {
    return NextResponse.redirect(new URL('/dashboard', req.nextUrl))
  }

  // Root redirect
  if (path === '/') {
    return NextResponse.redirect(new URL(session.isAuth ? '/dashboard' : '/login', req.nextUrl))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
}
