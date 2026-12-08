import { Test, TestingModule } from '@nestjs/testing';
import { RvlistingController } from './rvlisting.controller';
import { RvlistingService } from './rvlisting.service';

describe('RvlistingController', () => {
  let controller: RvlistingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RvlistingController],
      providers: [RvlistingService],
    }).compile();

    controller = module.get<RvlistingController>(RvlistingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
