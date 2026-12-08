import { Module } from '@nestjs/common';
import { UploadService } from './upload.service';
import { CloudinaryProvider } from './cloudinary.provider';
import { UploadController } from './upload.controller';

@Module({
    providers: [CloudinaryProvider, UploadService],
    controllers: [UploadController],
    exports: [CloudinaryProvider, UploadService],
})
export class UploadModule { }
