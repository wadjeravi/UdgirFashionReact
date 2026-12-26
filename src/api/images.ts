import { apiClient } from './client';

export type ImageFolder =
  | 'PRODUCTS'
  | 'CATEGORIES'
  | 'BANNERS'
  | 'NOTIFICATIONS'
  | 'MERCHANT_DOCUMENTS';

/** A local file, in the shape React Native's FormData expects. */
export interface UploadFile {
  uri: string;
  name: string;
  type: string;
}

export interface ImageResponse {
  fileId: string;
  filePath: string;
  url: string;
  thumbnailUrl: string;
  width: number | null;
  height: number | null;
  sizeBytes: number | null;
}

export async function uploadImage(
  file: UploadFile,
  folder: ImageFolder,
  merchantId: number,
): Promise<ImageResponse> {
  const form = new FormData();
  form.append('file', file);

  const { data } = await apiClient.post<ImageResponse>('/api/images', form, {
    params: { folder, merchantId },
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  });
  return data;
}

export async function deleteImage(fileId: string): Promise<void> {
  await apiClient.delete(`/api/images/${encodeURIComponent(fileId)}`);
}
