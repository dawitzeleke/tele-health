// src/obs/obs.service.ts
import { Injectable } from '@nestjs/common';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Agent } from 'https';
import { NodeHttpHandler } from '@smithy/node-http-handler';

@Injectable()
export class ObsService {
  private s3: S3Client;

  private bucket = process.env.OBS_BUCKET!;
  private endpoint = process.env.OBS_ENDPOINT!; // e.g. http://127.0.0.1:9000
  private accessKey = process.env.OBS_ACCESS_KEY!;
  private secretKey = process.env.OBS_SECRET_KEY!;
  private region = process.env.OBS_REGION!;

  constructor() {
    this.s3 = new S3Client({
        region: this.region,
        endpoint: this.endpoint,
        credentials: {
            accessKeyId: this.accessKey,
            secretAccessKey: this.secretKey,
        },
        forcePathStyle: true,
        requestHandler: new NodeHttpHandler({
            httpsAgent: new Agent({
            rejectUnauthorized: false,  // <-- ALLOW self-signed certs
            }),
        }),
    });
  }

  /** Upload File Buffer */
  async uploadObject(buffer: Buffer, key: string, mimetype: string) {
    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: mimetype,
      }),
    );

    return key;
  }

  /** Get Read URL (Presigned) */
  async getObjectUrl(key: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    return await getSignedUrl(this.s3, command, { expiresIn: 3600 }); // 1 hour
  }

  /** Delete Object */
  async deleteObject(key: string) {
    await this.s3.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
    );
  }
}
