import { Test, TestingModule } from '@nestjs/testing';
import { PartsinventoryController } from './partsinventory.controller';
import { PartsinventoryService } from './partsinventory.service';

describe('PartsinventoryController', () => {
  let controller: PartsinventoryController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PartsinventoryController],
      providers: [PartsinventoryService],
    }).compile();

    controller = module.get<PartsinventoryController>(PartsinventoryController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
