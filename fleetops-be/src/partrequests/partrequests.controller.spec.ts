import { Test, TestingModule } from '@nestjs/testing';
import { PartrequestsController } from './partrequests.controller';

describe('PartrequestsController', () => {
  let controller: PartrequestsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PartrequestsController],
    }).compile();

    controller = module.get<PartrequestsController>(PartrequestsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
