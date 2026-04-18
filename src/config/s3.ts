import AWS from 'aws-sdk';
import { config } from './index';

AWS.config.update({
  region: config.aws.region,
  accessKeyId: config.aws.accessKeyId,
  secretAccessKey: config.aws.secretAccessKey,
});

export const s3Client = new AWS.S3();

export const uploadToS3 = async (
  key: string,
  body: Buffer,
  contentType: string
): Promise<string> => {
  const params = {
    Bucket: config.aws.s3BucketName,
    Key: key,
    Body: body,
    ContentType: contentType,
    ServerSideEncryption: 'AES256',
  };

  const result = await s3Client.upload(params).promise();
  return result.Location;
};

export const deleteFromS3 = async (key: string): Promise<void> => {
  const params = {
    Bucket: config.aws.s3BucketName,
    Key: key,
  };

  await s3Client.deleteObject(params).promise();
};

export const getSignedUrl = (key: string, expiresIn: number = 3600): string => {
  return s3Client.getSignedUrl('getObject', {
    Bucket: config.aws.s3BucketName,
    Key: key,
    Expires: expiresIn,
  });
};
