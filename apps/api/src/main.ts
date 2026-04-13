import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import type { Request, Response, NextFunction } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  // CRITICAL: Validate JWT_SECRET exists and is not a default/unsafe value
  const jwtSecret = configService.get<string>('JWT_SECRET');
  if (!jwtSecret || jwtSecret === '' || jwtSecret === 'default-secret-key') {
    console.error('❌ FATAL: JWT_SECRET is not configured or uses the default value.');
    console.error('   Set a strong, unique JWT_SECRET in your .env file before starting the application.');
    console.error('   Example: JWT_SECRET=$(openssl rand -hex 32)');
    process.exit(1);
  }

  const jwtRefreshSecret = configService.get<string>('JWT_REFRESH_SECRET');
  if (!jwtRefreshSecret || jwtRefreshSecret === '' || jwtRefreshSecret === 'default-secret-key') {
    console.error('❌ FATAL: JWT_REFRESH_SECRET is not configured or uses the default value.');
    console.error('   Set a strong, unique JWT_REFRESH_SECRET in your .env file before starting the application.');
    process.exit(1);
  }

  console.log('✅ JWT secrets validated successfully');

  // Security
  app.use(helmet());

  // Rate limiting for auth endpoints (prevent brute force)
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 requests per windowMs
    message: {
      statusCode: 429,
      message: 'Too many login attempts, please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Apply rate limiting to auth endpoints
  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth/register', authLimiter);
  app.use('/api/auth/refresh', authLimiter);

  app.use((req: Request, res: Response, next: NextFunction) => {
    // Simple compression alternative
    next();
  });

  // CORS
  app.enableCors({
    origin: configService.get('WEB_URL', 'http://localhost:3000'),
    credentials: true,
  });

  // Global prefix
  app.setGlobalPrefix('api');

  // Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // API Documentation
  const config = new DocumentBuilder()
    .setTitle('PC Shop Management API')
    .setDescription('Complete API for PC & Laptop Shop Management System')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // Health check
  app.getHttpAdapter().get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const port = configService.get('API_PORT', 3001);
  await app.listen(port, '0.0.0.0');

  console.log(`🚀 API running on: http://localhost:${port}`);
  console.log(`📚 API Docs: http://localhost:${port}/api/docs`);
  console.log(`❤️  Health: http://localhost:${port}/health`);
  console.log(`🔌 WebSocket: ws://localhost:${port}/ws`);
}

bootstrap();
