import { NextResponse, type NextRequest } from 'next/server'
import { negotiateLocale } from './core/locale'

export const config = {
  matcher: '/',
}

const proxy = (request: NextRequest) => {
  const locale = negotiateLocale(request.headers.get('accept-language'))
  return NextResponse.redirect(new URL(`/${locale}`, request.url))
}

export default proxy
