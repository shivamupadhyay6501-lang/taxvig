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
  try {
    console.log(`📥 Downloading from R2: ${key}`);
    
    const response = await r2Client.send(
      new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
      })
    );

    const bodyString = await response.Body?.transformToString();
    const data = JSON.parse(bodyString || '{}');
    
    console.log(`✅ Downloaded from R2: ${key} (${bodyString?.length || 0} bytes)`);
    return data;
  } catch (error: any) {
    console.error(`❌ R2 Download Error for key: ${key}`, {
      error: error.message,
      code: error.Code,
      bucket: BUCKET_NAME,
      endpoint: process.env.R2_ENDPOINT
    });
    
    // Return null instead of throwing - let caller handle it
    return null;
  }
}

/**
 * Generate R2 key for period data
 */
export function generateR2Key(clientId: string, period: string, type: 'tally' | 'gstr2b'): string {
  return `clients/${clientId}/${period}/${type}.json`;
}
