import { Injectable } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { v2: cloudinary } = require('cloudinary');

export interface UploadResult {
  url: string;
  publicId: string;
  secureUrl: string;
}

interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
}

@Injectable()
export class UploadService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_NAME,
      api_key: process.env.CLOUDINARY_KEY,
      api_secret: process.env.CLOUDINARY_SECRET,
      secure: process.env.CLOUDINARY_SECURE !== 'false',
    });
  }

  async uploadImage(buffer: Buffer, _filename: string): Promise<UploadResult> {
    const folder = process.env.CLOUDINARY_FOLDER || 'car-hub';

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
        },
        (error: Error | undefined, result: CloudinaryUploadResult | undefined) => {
          if (error) {
            reject(error);
            return;
          }
          if (!result) {
            reject(new Error('Upload failed: no result'));
            return;
          }
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            secureUrl: result.secure_url,
          });
        },
      );
      uploadStream.end(buffer);
    });
  }

  isConfigured(): boolean {
    return !!(
      process.env.CLOUDINARY_NAME &&
      process.env.CLOUDINARY_KEY &&
      process.env.CLOUDINARY_SECRET
    );
  }
}
