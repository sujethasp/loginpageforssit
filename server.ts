import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { createAuthDatabase } from './src/server/db.ts';
import { createAuthRouter } from './src/server/authRoutes.ts';
import { buildProjectPresentationPptx } from './src/server/pptxBuilder.ts';
import { PRESENTATION_META } from './src/shared/presentationData.ts';

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProduction = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '16kb' }));

  const db = createAuthDatabase();
  db.seedDemoUsersIfEmpty();

  app.get('/api/presentation/pptx', async (_req, res) => {
    try {
      const buffer = await buildProjectPresentationPptx();
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      );
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${PRESENTATION_META.fileName}"`
      );
      res.setHeader('Cache-Control', 'no-store');
      res.send(buffer);
    } catch (error: unknown) {
      console.error('Failed to build presentation PPTX:', error);
      res.status(500).json({ error: 'Unable to generate PowerPoint presentation.' });
    }
  });

  app.use('/api', createAuthRouter(db));
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Keystone Access server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
