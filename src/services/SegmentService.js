export const sendSegmentRequest = async (imageInfo) => {
  try {
    // Create FormData for multipart/form-data request
    const formData = new FormData();
    
    // Convert image URI to blob/file
    let imageFile;
    
    if (imageInfo.uri.startsWith('data:')) {
      // If it's a base64 data URI, convert to blob
      const response = await fetch(imageInfo.uri);
      const blob = await response.blob();
      imageFile = new File([blob], 'image.jpg', { type: 'image/jpeg' });
    } else if (imageInfo.uri.startsWith('blob:')) {
      // If it's a blob URL, fetch the blob
      const response = await fetch(imageInfo.uri);
      const blob = await response.blob();
      imageFile = new File([blob], 'image.jpg', { type: 'image/jpeg' });
    } else {
      // For file input, imageInfo might already be a File object
      imageFile = imageInfo.file || imageInfo;
    }
    
    // Append the file to FormData with key 'file' (as expected by backend)
    formData.append('file', imageFile);
    
    console.log('📤 Sending segmentation request to backend');
    
    const response = await fetch('http://localhost:8000/analyze', {
      method: 'POST',
      body: formData
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    console.log('✅ Segmentation response received');
    
    // Convert response to blob and create object URL
    const blob = await response.blob();
    const imageUrl = URL.createObjectURL(blob);
    
    return {
      success: true,
      data: {
        segmentation_mask: imageUrl, // Object URL for the blob
        blob: blob, // Keep reference to blob for download
        // Note: confidence and mask_shape are not available with blob response
        // You may need to modify backend to return JSON with these values
      }
    };
    
  } catch (error) {
    console.error('❌ Segmentation request failed:', error);
    
    return {
      success: false,
      error: `Request error: ${error.message}`,
    };
  }
};

// Helper function to create image element from blob URL
export const createImageFromBlobUrl = (blobUrl, elementId = null) => {
  try {
    if (elementId) {
      // Set to existing element
      const existingElement = document.getElementById(elementId);
      if (existingElement) {
        existingElement.src = blobUrl;
        return existingElement;
      }
    }
    
    // Create new image element
    const img = document.createElement('img');
    img.src = blobUrl;
    img.alt = 'Segmentation Result';
    img.style.maxWidth = '100%';
    img.style.height = 'auto';
    
    return img;
  } catch (error) {
    console.error('❌ Error creating image from blob URL:', error);
    return null;
  }
};

// Helper function to download segmentation mask from blob
export const downloadSegmentationMask = (blobOrUrl, filename = 'segmentation_mask.png') => {
  try {
    let downloadUrl;
    
    if (typeof blobOrUrl === 'string') {
      // If it's already a URL (blob URL or data URL)
      downloadUrl = blobOrUrl;
    } else {
      // If it's a blob, create object URL
      downloadUrl = URL.createObjectURL(blobOrUrl);
    }
    
    // Create download link
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up object URL if we created it
    if (typeof blobOrUrl !== 'string') {
      URL.revokeObjectURL(downloadUrl);
    }
    
    console.log('✅ Segmentation mask downloaded');
  } catch (error) {
    console.error('❌ Error downloading segmentation mask:', error);
  }
};

// Helper function to cleanup blob URLs to prevent memory leaks
export const revokeBlobUrl = (blobUrl) => {
  try {
    if (blobUrl && blobUrl.startsWith('blob:')) {
      URL.revokeObjectURL(blobUrl);
      console.log('🧹 Blob URL cleaned up');
    }
  } catch (error) {
    console.error('❌ Error revoking blob URL:', error);
  }
};