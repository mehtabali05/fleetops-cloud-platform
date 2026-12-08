import { Test, TestingModule } from '@nestjs/testing';
import { BranchsettingsController } from './branchsettings.controller';

describe('BranchsettingsController', () => {
  let controller: BranchsettingsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BranchsettingsController],
    }).compile();

    controller = module.get<BranchsettingsController>(BranchsettingsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
