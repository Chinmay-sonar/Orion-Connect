/**
 * Utility to compress images before storing them in Firestore.
 * Firestore has a 1MB document limit, so raw base64 images will fail.
 * This resizes images to a reasonable size and compresses quality.
 */

/**
 * Compress a base64 image string to fit within Firestore limits.
 * Returns a smaller base64 string.
 */
export function compressImage(base64: string, maxWidth = 800, quality = 0.6): Promise<string> {
  return new Promise((resolve, reject) => {
    // If it's not a data URL (e.g. an external URL), return as-is
    if (!base64.startsWith('data:')) {
      resolve(base64);
      return;
    }

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      
      let width = img.width;
      let height = img.height;

      // Scale down if wider than maxWidth
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      // Convert to JPEG for better compression
      const compressed = canvas.toDataURL('image/jpeg', quality);
      resolve(compressed);
    };

    img.onerror = () => {
      // If image fails to load, return original
      console.warn('Image compression failed, using original');
      resolve(base64);
    };

    img.src = base64;
  });
}

/**
 * Compress an array of base64 images.
 */
export async function compressImages(images: string[], maxWidth = 800, quality = 0.6): Promise<string[]> {
  return Promise.all(images.map(img => compressImage(img, maxWidth, quality)));
}
