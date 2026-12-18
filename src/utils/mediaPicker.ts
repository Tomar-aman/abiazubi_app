import { launchImageLibrary } from 'react-native-image-picker';
import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';
import { uploadMedia } from '../api/employer';
import type { StoredFile } from '../api/types';

export const MAX_LOGO_BYTES = 2 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_DOC_BYTES = 10 * 1024 * 1024;

export class MediaValidationError extends Error {
  constructor(public readonly code: 'logo_size' | 'image_size' | 'doc_size') {
    super(code);
  }
}

export async function pickAndUploadImages(options: {
  selectionLimit: number;
  maxBytes: number;
  sizeErrorCode: 'logo_size' | 'image_size';
}): Promise<StoredFile[]> {
  const result = await launchImageLibrary({
    mediaType: 'photo',
    selectionLimit: options.selectionLimit,
    quality: 0.9,
    restrictMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  });

  if (result.didCancel || !result.assets || result.assets.length === 0) {
    return [];
  }

  const validAssets = result.assets.filter(a => Boolean(a.uri));
  for (const asset of validAssets) {
    if (asset.fileSize && asset.fileSize > options.maxBytes) {
      throw new MediaValidationError(options.sizeErrorCode);
    }
  }

  const files = validAssets.map((asset, idx) => ({
    uri: asset.uri!,
    name: asset.fileName || `image_${Date.now()}_${idx}.jpg`,
    type: asset.type || 'image/jpeg',
  }));

  const res = await uploadMedia('image', files);
  return res.files;
}

export async function pickAndUploadDocuments(
  allowMultiSelection = true,
): Promise<StoredFile[]> {
  try {
    const picked = await pick({
      allowMultiSelection,
      type: [types.pdf, types.doc, types.docx],
    });

    if (!picked || picked.length === 0) {
      return [];
    }

    for (const file of picked) {
      if (file.size && file.size > MAX_DOC_BYTES) {
        throw new MediaValidationError('doc_size');
      }
    }

    const files = picked.map((file, idx) => ({
      uri: file.uri,
      name: file.name || `document_${Date.now()}_${idx}.pdf`,
      type: file.type || 'application/pdf',
    }));

    const res = await uploadMedia('document', files);
    return res.files;
  } catch (err) {
    if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
      return [];
    }
    throw err;
  }
}
