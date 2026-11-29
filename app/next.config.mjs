/** @type {import('next').NextConfig} */
const nextConfig = {
  // Image autonome : le runtime ne contient que le serveur + les deps utilisées.
  output: 'standalone',
  poweredByHeader: false,
  reactStrictMode: true,
  compress: true,
  // Gardé hors du bundle : copié tel quel dans l'image, il sert aussi à
  // scripts/test-mail.mjs (même version que celle du formulaire).
  serverExternalPackages: ['nodemailer'],

  async headers() {
    // Next.js a besoin de scripts/styles inline pour l'hydratation : pas de
    // nonce ici, mais tout le reste est verrouillé sur l'origine.
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; ');

    const staticCache = 'public, max-age=86400, stale-while-revalidate=604800';
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      // Fichiers non hachés : un jour de cache, revalidation en arrière-plan.
      { source: '/photos/:path*', headers: [{ key: 'Cache-Control', value: staticCache }] },
      { source: '/brand/:path*', headers: [{ key: 'Cache-Control', value: staticCache }] },
    ];
  },
};

export default nextConfig;
