import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';

const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = process.env.R2_BUCKET_NAME!;

/**
 * Upload data to R2 storage
 */
export async function uploadToR2(
  key: string,
  data: any
): Promise<string> {
  const jsonData = JSON.stringify(data);
  
  await r2Client.send(
    new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: jsonData,
      ContentType: 'application/json',
    })
  );

  return `r2://${BUCKET_NAME}/${key}`;
}

/**
 * Download data from R2 storage
 */
export async function downloadFromR2(key: string): Promise<any> {
  const response = await r2Client.send(
    new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    })
  );

  const bodyString = await response.Body?.transformToString();
  return JSON.parse(bodyString || '{}');
}

/**
 * Generate R2 key for period data
 */
export function generateR2Key(clientId: string, period: string, type: 'tally' | 'gstr2b'): string {
  return `clients/${clientId}/${period}/${type}.json`;
}
