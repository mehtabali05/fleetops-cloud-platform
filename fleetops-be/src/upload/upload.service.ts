import { Injectable, BadRequestException } from "@nestjs/common";
import { v2 as cloudinary, UploadApiResponse, UploadApiErrorResponse } from "cloudinary";
import { CloudinaryResponse } from "./cloudinary-response";

@Injectable()
export class UploadService {
    async uploadFile(
        file: Express.Multer.File,
        folder: string = "rv-rental"
    ): Promise<CloudinaryResponse> {
        // Validation: Ensure file buffer exists before streaming
        if (!file || !file.buffer) {
            throw new BadRequestException("No file buffer provided");
        }

        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: folder,
                    resource_type: 'auto',
                },
                (error: UploadApiErrorResponse | undefined, result: UploadApiResponse | undefined) => {
                    if (error) return reject(error);

                    if (!result) {
                        return reject(new Error("Cloudinary upload resulted in undefined result"));
                    }

                    // Cast to CloudinaryResponse to resolve the TS2345 error
                    resolve(result as CloudinaryResponse);
                }
            );

            uploadStream.end(file.buffer);
        });
    }

    async deleteFile(publicId: string): Promise<void> {
        return new Promise((resolve, reject) => {
            cloudinary.uploader.destroy(publicId, (error, result) => {
                if (error) return reject(error);
                if (result.result !== "ok" && result.result !== "not found") {
                    return reject(new Error(`Cloudinary delete failed: ${result.result}`));
                }
                resolve();
            });
        });
    }
}