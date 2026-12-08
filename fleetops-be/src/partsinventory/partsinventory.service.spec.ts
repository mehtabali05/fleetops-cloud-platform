import { Test, TestingModule } from '@nestjs/testing';
import { PartsinventoryService } from './partsinventory.service';

describe('PartsinventoryService', () => {
  let service: PartsinventoryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PartsinventoryService],
    }).compile();

    service = module.get<PartsinventoryService>(PartsinventoryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
