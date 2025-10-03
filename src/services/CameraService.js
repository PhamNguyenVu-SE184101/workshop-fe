/**
 * Camera Service for Web - Handles image capture and file selection
 * Replaces React Native camera functionality with web APIs
 */

class CameraService {
  /**
   * Take picture using webcam (web implementation)
   */
  async takePicture(options = {}) {
    try {
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera not supported on this device');
      }

      // Get camera stream
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 1280 },
          height: { ideal: 960 },
          facingMode: 'environment' // Use back camera if available
        } 
      });

      // Create video element to display stream
      const video = document.createElement('video');
      video.srcObject = stream;
      video.autoplay = true;
      video.playsInline = true;

      // Create canvas for capture
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      // Wait for video to be ready
      await new Promise((resolve) => {
        video.addEventListener('loadedmetadata', resolve);
      });

      // Set canvas size to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Draw video frame to canvas
      context.drawImage(video, 0, 0);

      // Stop the camera stream
      stream.getTracks().forEach(track => track.stop());

      // Convert canvas to blob
      const blob = await new Promise(resolve => 
        canvas.toBlob(resolve, 'image/jpeg', options.quality || 0.8)
      );

      // Create object URL
      const uri = URL.createObjectURL(blob);

      return {
        uri,
        width: canvas.width,
        height: canvas.height,
        type: 'image/jpeg',
        fileSize: blob.size,
        fileName: `camera_${Date.now()}.jpg`,
        blob
      };

    } catch (error) {
      console.error('Camera capture error:', error);
      throw new Error('Failed to capture image from camera');
    }
  }

  /**
   * Pick image from file system
   */
  async pickImageFromLibrary(options = {}) {
    return new Promise((resolve, reject) => {
      try {
        // Create file input element
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.style.display = 'none';

        // Handle file selection
        input.addEventListener('change', async (event) => {
          const file = event.target.files[0];
          
          if (!file) {
            resolve(null);
            return;
          }

          try {
            // Validate file type
            if (!file.type.startsWith('image/')) {
              throw new Error('Selected file is not an image');
            }

            // Validate file size (max 10MB)
            const maxSize = 10 * 1024 * 1024;
            if (file.size > maxSize) {
              throw new Error('Image file is too large (max 10MB)');
            }

            // Create object URL
            const uri = URL.createObjectURL(file);

            // Get image dimensions
            const img = new Image();
            img.onload = () => {
              resolve({
                uri,
                width: img.width,
                height: img.height,
                type: file.type,
                fileSize: file.size,
                fileName: file.name,
                blob: file
              });
            };
            img.onerror = () => {
              reject(new Error('Failed to load image'));
            };
            img.src = uri;

          } catch (error) {
            reject(error);
          }
        });

        // Handle cancel
        input.addEventListener('cancel', () => {
          resolve(null);
        });

        // Trigger file picker
        document.body.appendChild(input);
        input.click();
        document.body.removeChild(input);

      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Check camera permissions
   */
  async checkCameraPermission() {
    try {
      if (!navigator.permissions) {
        // Permissions API not supported, assume granted
        return { status: 'granted' };
      }

      const permission = await navigator.permissions.query({ name: 'camera' });
      return { status: permission.state };
    } catch (error) {
      console.warn('Could not check camera permission:', error);
      return { status: 'granted' }; // Assume granted if check fails
    }
  }

  /**
   * Request camera permissions
   */
  async requestCameraPermission() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach(track => track.stop());
      return { status: 'granted' };
    } catch (error) {
      console.error('Camera permission denied:', error);
      return { status: 'denied' };
    }
  }
}

// Export singleton instance
export const cameraService = new CameraService();
export default cameraService;