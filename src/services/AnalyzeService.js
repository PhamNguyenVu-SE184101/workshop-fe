import axios from 'axios';

export const sendAnalyzeRequest = async (imageInfo) => {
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
    
    const response = await axios.post('http://localhost:8000/analyze', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 3000, // 3 seconds timeout
    });
    
    return {
      success: true,
      data: response.data, // This should contain { disease: "Normal", confidence: 0.4855460524559021 }
    };
    
  } catch (error) {
    console.error('Analyze request failed:', error);
    
    if (error.response) {
      // Server responded with error status
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
      
      return {
        success: false,
        error: `Server error: ${error.response.status} - ${error.response.data?.detail || 'Unknown error'}`,
      };
    } else if (error.request) {
      // Request made but no response received
      return {
        success: false,
        error: 'No response from server. Please check your connection.',
      };
    } else {
      // Error in request setup
      return {
        success: false,
        error: `Request error: ${error.message}`,
      };
    }
  }
};