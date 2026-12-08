import { Test, TestingModule } from '@nestjs/testing';
import { RvlistingService } from './rvlisting.service';

describe('RvlistingService', () => {
  let service: RvlistingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RvlistingService],
    }).compile();

    service = module.get<RvlistingService>(RvlistingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
