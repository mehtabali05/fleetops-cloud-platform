import { Test, TestingModule } from '@nestjs/testing';
import { PartrequestsService } from './partrequests.service';

describe('PartrequestsService', () => {
  let service: PartrequestsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PartrequestsService],
    }).compile();

    service = module.get<PartrequestsService>(PartrequestsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
