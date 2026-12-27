import { NextResponse } from 'next/server';

// ===== SETTINGS =====
// true  = visitors see the temporary issue notice
// false = site works normally
const MAINTENANCE_MODE = true;

// 503 = Service Unavailable (recommended: tells search engines the issue is temporary)
// Use 404 instead if you want a plain "Not Found" response
const STATUS_CODE = 503;

// Suggested wait time before retrying, in seconds (600 = 10 minutes)
const RETRY_AFTER = '600';

// Text shown to visitors (edit here if needed)
const PAGE_TITLE = "We're experiencing a temporary issue";
const PAGE_TEXT =
  'Our server is currently running slower than usual, which may cause a brief disruption. We are working to resolve it as quickly as possible. Thank you for your patience.';
const API_MESSAGE =
  'Our server is currently running slower than usual. Please try again shortly.';
// ====================

const PAGE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${PAGE_TITLE}</title>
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
    .box { max-width: 560px; }
    h1 { font-size: 1.8rem; font-weight: 600; margin: 0 0 16px; }
    p { color: #cbd5e1; font-size: 1.05rem; line-height: 1.6; margin: 0; }
  </style>
</head>
<body>
  <main class="box">
    <h1>${PAGE_TITLE}</h1>
    <p>${PAGE_TEXT}</p>
  </main>
</body>
</html>`;

export function middleware(request) {
  // Normal mode: let the request reach the site
  if (!MAINTENANCE_MODE) {
    return NextResponse.next();
  }

  // API routes get a JSON response, so the app's code does not break
  if (request.nextUrl.pathname.startsWith('/api')) {
    return new Response(
      JSON.stringify({
        error: 'service_unavailable',
        message: API_MESSAGE,
      }),
      {
        status: STATUS_CODE,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': RETRY_AFTER,
        },
      }
    );
  }

  // All other pages get the HTML notice
  return new Response(PAGE_HTML, {
    status: STATUS_CODE,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Retry-After': RETRY_AFTER,
    },
  });
}

export const config = {
  matcher: '/:path*',
};
