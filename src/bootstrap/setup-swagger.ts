import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { SESSION_COOKIE_NAMES } from '../shared/utils/request-session.utils';

export function setupSwagger(app: NestExpressApplication): void {
  //   if (process.env.NODE_ENV === 'production') {
  //     return;
  //   }
  const builder = new DocumentBuilder()
    .setTitle('Ecommerce API')
    .setVersion('1.0')
    .addBearerAuth({ type: 'http', bearerFormat: 'Session token' });

  for (const name of SESSION_COOKIE_NAMES) {
    builder.addCookieAuth(name, { type: 'apiKey' }, name);
  }

  const document = SwaggerModule.createDocument(app, builder.build());

  SwaggerModule.setup('docs', app, document);
}
