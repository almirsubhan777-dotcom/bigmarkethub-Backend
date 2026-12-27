import { NextResponse } from 'next/server';

// ===== SETTINGS (yahan se control karein) =====
// true  = site maintenance mode mein chali jaye gi
// false = site normal chalegi
const MAINTENANCE_MODE = true;

// 503 = maintenance (recommended, Google ko pata chalta hai ke ye temporary hai)
// 404 = agar exact 404 chahiye to yahan 503 ki jagah 404 likh dein
const STATUS_CODE = 503;
// ==============================================

const MAINTENANCE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Under Maintenance</title>
  <style>
    html, body { height: 100%; margin: 0; }
    body {
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0f172a;
      color: #ffffff;
      font-family: Arial, Helvetica, sans-serif;
      text-align: center;
      padding: 20px;
      box-sizing: border-box;
    }
    h1 { font-size: 2rem; margin: 0 0 12px; }
    p { color: #cbd5e1; font-size: 1.05rem; margin: 6px 0; }
  </style>
</head>
<body>
  <div>
    <h1>Website Under Maintenance</h1>
    <p>We are doing some maintenance right now. We will be back soon.</p>
    <p>Hum abhi kuch maintenance kar rahe hain. Jald wapas aayen ge.</p>
  </div>
</body>
</html>`;

export function middleware(request) {
  // Maintenance band ho to site normal chalegi
  if (!MAINTENANCE_MODE) {
    return NextResponse.next();
  }

  // API routes ko JSON jawab milega (frontend ka code crash nahi hoga)
  if (request.nextUrl.pathname.startsWith('/api')) {
    return new Response(
      JSON.stringify({
        error: 'maintenance',
        message: 'Server is under maintenance. Please try again later.',
      }),
      {
        status: STATUS_CODE,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': '3600',
        },
      }
    );
  }

  // Baqi sab pages ke liye maintenance page
  return new Response(MAINTENANCE_HTML, {
    status: STATUS_CODE,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Retry-After': '3600',
    },
  });
}

export const config = {
  matcher: '/:path*',
};
