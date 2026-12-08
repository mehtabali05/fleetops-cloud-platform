import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import cookieParser from "cookie-parser";
import { ValidationPipe, Logger } from "@nestjs/common";
import helmet from "helmet";
import { GlobalExceptionFilter } from "./common/filters/global-exception.filter";

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  console.log("Starting app...");
  const app = await NestFactory.create(AppModule);

  // Security: Helmet
  app.use(helmet());

  // CORS: Tighten origins
  const allowedOrigins = process.env.ALLOWED_ORIGINS 
    ? process.env.ALLOWED_ORIGINS.split(',') 
    : [
        "http://localhost:5173",
        "http://localhost:4000",
        "https://rv-rental-fe.vercel.app"
      ];

  app.enableCors({
    origin: allowedOrigins,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'x-requested-with'],
  }); 

  app.use(cookieParser());

  // Global Filter for standardized error responses
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Global Validation Pipe with strict settings
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    transformOptions: {
      enableImplicitConversion: true,
    },
  }));

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  logger.log(`Server running on port ${port}`);
}
bootstrap();
