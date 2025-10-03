/**
 * Image Upload Service - Handles image upload to server
 * Simulates upload process with progress tracking
 */

/**
 * Upload single image to server
 * @param {Object} imageInfo - Image information object
 * @param {Function} progressCallback - Progress callback function
 * @returns {Promise<Object>} Upload result
 */
export const uploadImage = async (imageInfo, progressCallback) => {
  try {
    console.log('Starting image upload:', imageInfo.fileName);
    
    // Simulate upload progress
    for (let progress = 0; progress <= 100; progress += 10) {
      await new Promise(resolve => setTimeout(resolve, 100)); // 100ms delay
      
      if (progressCallback) {
        progressCallback(progress);
      }
    }

    // Simulate API response
    const result = {
      success: true,
      data: {
        id: `img_${Date.now()}`,
        url: imageInfo.uri,
        fileName: imageInfo.fileName,
        fileSize: imageInfo.fileSize,
        uploadedAt: new Date().toISOString(),
        metadata: {
          width: imageInfo.width,
          height: imageInfo.height,
          type: imageInfo.type
        }
      },
      message: 'Image uploaded successfully'
    };

    console.log('Upload completed successfully:', result);
    return result;

  } catch (error) {
    console.error('Upload error:', error);
    return {
      success: false,
      error: error.message || 'Upload failed'
    };
  }
};

/**
 * Upload multiple images to server
 * @param {Array<Object>} imageInfoList - Array of image information objects
 * @param {Function} progressCallback - Progress callback function
 * @returns {Promise<Object>} Upload result
 */
export const uploadMultipleImages = async (imageInfoList, progressCallback) => {
  try {
    console.log(`Starting upload of ${imageInfoList.length} images`);
    
    const results = [];
    const totalImages = imageInfoList.length;
    
    for (let i = 0; i < totalImages; i++) {
      const imageInfo = imageInfoList[i];
      
      // Upload individual image
      const uploadResult = await uploadImage(imageInfo, (imageProgress) => {
        // Calculate overall progress
        const overallProgress = Math.round(
          ((i * 100) + imageProgress) / totalImages
        );
        
        if (progressCallback) {
          progressCallback(overallProgress);
        }
      });
      
      results.push(uploadResult);
      
      if (!uploadResult.success) {
        throw new Error(`Failed to upload ${imageInfo.fileName}: ${uploadResult.error}`);
      }
    }

    return {
      success: true,
      data: {
        uploadedImages: results.map(r => r.data),
        totalCount: totalImages,
        uploadedAt: new Date().toISOString()
      },
      message: `Successfully uploaded ${totalImages} images`
    };

  } catch (error) {
    console.error('Multiple upload error:', error);
    return {
      success: false,
      error: error.message || 'Multiple upload failed'
    };
  }
};

/**
 * Delete image from server
 * @param {string} imageId - Image ID to delete
 * @returns {Promise<Object>} Delete result
 */
export const deleteImage = async (imageId) => {
  try {
    console.log('Deleting image:', imageId);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      success: true,
      message: 'Image deleted successfully'
    };

  } catch (error) {
    console.error('Delete error:', error);
    return {
      success: false,
      error: error.message || 'Delete failed'
    };
  }
};

/**
 * Get image info from server
 * @param {string} imageId - Image ID
 * @returns {Promise<Object>} Image info
 */
export const getImageInfo = async (imageId) => {
  try {
    console.log('Getting image info:', imageId);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return {
      success: true,
      data: {
        id: imageId,
        fileName: `image_${imageId}.jpg`,
        fileSize: 1024000, // 1MB
        uploadedAt: new Date().toISOString(),
        metadata: {
          width: 1280,
          height: 960,
          type: 'image/jpeg'
        }
      }
    };

  } catch (error) {
    console.error('Get image info error:', error);
    return {
      success: false,
      error: error.message || 'Failed to get image info'
    };
  }
};

/**
 * Compress image before upload
 * @param {Object} imageInfo - Image information object
 * @param {number} quality - Compression quality (0-1)
 * @param {number} maxWidth - Maximum width
 * @param {number} maxHeight - Maximum height
 * @returns {Promise<Object>} Compressed image info
 */
export const compressImage = async (imageInfo, quality = 0.8, maxWidth = 1920, maxHeight = 1080) => {
  try {
    console.log('Compressing image:', imageInfo.fileName);
    
    return new Promise((resolve, reject) => {
      const img = new Image();
      
      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }
        
        // Create canvas for compression
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = width;
        canvas.height = height;
        
        // Draw and compress
        ctx.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            const compressedUri = URL.createObjectURL(blob);
            
            resolve({
              uri: compressedUri,
              width,
              height,
              type: blob.type,
              fileSize: blob.size,
              fileName: `compressed_${imageInfo.fileName}`,
              blob
            });
          },
          'image/jpeg',
          quality
        );
      };
      
      img.onerror = () => {
        reject(new Error('Failed to load image for compression'));
      };
      
      img.src = imageInfo.uri;
    });

  } catch (error) {
    console.error('Compression error:', error);
    throw new Error('Image compression failed');
  }
};

// Default export object
export default {
  uploadImage,
  uploadMultipleImages,
  deleteImage,
  getImageInfo,
  compressImage
};