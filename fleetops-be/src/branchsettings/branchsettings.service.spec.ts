import { Test, TestingModule } from '@nestjs/testing';
import { BranchsettingsService } from './branchsettings.service';

describe('BranchsettingsService', () => {
  let service: BranchsettingsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BranchsettingsService],
    }).compile();

    service = module.get<BranchsettingsService>(BranchsettingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
