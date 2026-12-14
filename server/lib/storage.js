// Storage driver. The DB only keeps `storage_key`; public URLs are always
// STORAGE_PUBLIC_BASE_URL + key, so moving S3 -> R2 is a file copy plus one
// env change (ERD v2, decision 3).
import fs from 'node:fs/promises'
import path from 'node:path'
import { config } from '../config.js'

let s3Client
async function s3() {
  if (!s3Client) {
    const { S3Client } = await import('@aws-sdk/client-s3')
    s3Client = new S3Client({
      region: config.storage.region,
      endpoint: config.storage.endpoint || undefined,
    })
  }
  return s3Client
}

const localPath = (key) => path.resolve(config.storage.localDir, key)

export async function putObject(key, body, contentType) {
  if (config.storage.driver === 's3') {
    const { PutObjectCommand } = await import('@aws-sdk/client-s3')
    await (await s3()).send(
      new PutObjectCommand({
        Bucket: config.storage.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: 'public, max-age=31536000, immutable',
      }),
    )
    return
  }
  await fs.mkdir(path.dirname(localPath(key)), { recursive: true })
  await fs.writeFile(localPath(key), body)
}

export async function deleteObject(key) {
  if (config.storage.driver === 's3') {
    const { DeleteObjectCommand } = await import('@aws-sdk/client-s3')
    await (await s3()).send(new DeleteObjectCommand({ Bucket: config.storage.bucket, Key: key }))
    return
  }
  await fs.rm(localPath(key), { force: true })
}

export const publicUrl = (key) => `${config.storage.publicBaseUrl}/${key}`
