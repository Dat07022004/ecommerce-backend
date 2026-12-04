import { Controller } from '@nestjs/common';
import { EmailService } from './email.service';

@Controller('internal/email')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}
}
