import { AxiosError, AxiosHeaders, InternalAxiosRequestConfig } from 'axios';
import { apiClient, getErrorMessage } from '../src/api/client';
import { deleteImage, uploadImage } from '../src/api/images';
import { getApiBaseUrl } from '../src/config/env';

const originalAdapter = apiClient.defaults.adapter;
let sent: InternalAxiosRequestConfig;

function respondWith(status: number, data: unknown) {
  apiClient.defaults.adapter = async config => {
    sent = config;
    const response = {
      status,
      data,
      statusText: '',
      headers: new AxiosHeaders(),
      config,
    };
    if (status >= 400) {
      throw new AxiosError('failed', undefined, config, null, response);
    }
    return response;
  };
}

afterEach(() => {
  apiClient.defaults.adapter = originalAdapter;
});

test('uploadImage posts multipart data and returns the response body', async () => {
  respondWith(201, { fileId: 'abc' });
  const file = { uri: 'file:///a.jpg', name: 'a.jpg', type: 'image/jpeg' };

  await expect(uploadImage(file, 'PRODUCTS', 12)).resolves.toEqual({
    fileId: 'abc',
  });
  expect(sent.baseURL).toBe(getApiBaseUrl());
  expect(sent.method).toBe('post');
  expect(sent.url).toBe('/api/images');
  expect(sent.params).toEqual({ folder: 'PRODUCTS', merchantId: 12 });
  expect(sent.data).toBeInstanceOf(FormData);
  expect(sent.headers.getContentType()).toBe('multipart/form-data');
});

test('deleteImage escapes the file id', async () => {
  respondWith(204, '');
  await deleteImage('a/b');
  expect(sent.method).toBe('delete');
  expect(sent.url).toBe('/api/images/a%2Fb');
});

test('getErrorMessage prefers the server message', async () => {
  respondWith(400, { detail: 'Unsupported file type' });
  const error = await deleteImage('x').catch(e => e);
  expect(getErrorMessage(error)).toBe('Unsupported file type');
});

test('getErrorMessage handles network, timeout and unknown errors', () => {
  expect(getErrorMessage(new AxiosError('x', 'ERR_NETWORK'))).toMatch(
    /reach the server/,
  );
  expect(getErrorMessage(new AxiosError('x', 'ECONNABORTED'))).toMatch(
    /timed out/,
  );
  expect(getErrorMessage(new Error('x'))).toMatch(/went wrong/);
});

test('a missing production URL gives a clear error', () => {
  expect(() => getApiBaseUrl(false)).toThrow(/PROD_API_BASE_URL/);
});
