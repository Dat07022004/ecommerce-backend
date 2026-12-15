import { Test, TestingModule } from '@nestjs/testing';
import { InternalEmailController } from './email.controller';
import { EmailService } from './email.service';

describe('InternalEmailController', () => {
  let controller: InternalEmailController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InternalEmailController],
      providers: [{ provide: EmailService, useValue: {} }],
    }).compile();

    controller = module.get(InternalEmailController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
