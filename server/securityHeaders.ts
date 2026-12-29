import helmet from 'helmet';

// The app loads nothing from other sites. Styles need 'unsafe-inline' because React, the animation library and
// the terminal set inline styles. The confetti runs in a worker created from a blob.
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:'],
      fontSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
      workerSrc: ["'self'", 'blob:'],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
    },
  },
  strictTransportSecurity: { maxAge: 15552000, includeSubDomains: false },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
});
