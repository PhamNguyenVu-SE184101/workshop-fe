import React, { useState, useEffect } from "react";

// Import services
import { cameraService } from "../services/CameraService";
import { uploadImage } from "../services/ImageUploadService";
import { sendSegmentRequest, downloadSegmentationMask, revokeBlobUrl } from "../services/SegmentService";

const SegmentApp = () => {
  // State for managing selected/captured images
  const [selectedImage, setSelectedImage] = useState(null);

  // State for managing loading status
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [segmenting, setSegmenting] = useState(false);

  // State for managing API data
  const [segmentationResult, setSegmentationResult] = useState(null);

  // State for overlay controls
  const [showOverlay, setShowOverlay] = useState(true);
  const [overlayOpacity, setOverlayOpacity] = useState(0.7);

  // Cleanup blob URLs when component unmounts or result changes
  useEffect(() => {
    return () => {
      if (segmentationResult?.success && segmentationResult.data.segmentation_mask) {
        revokeBlobUrl(segmentationResult.data.segmentation_mask);
      }
    };
  }, [segmentationResult]);

  const handleTakePicture = async () => {
    try {
      console.log("📸 Starting camera capture");
      setIsLoading(true);

      const imageResult = await cameraService.takePicture({
        quality: 0.8,
        allowsEditing: true,
        aspect: [4, 3],
      });

      if (imageResult) {
        setSelectedImage(imageResult);
        await uploadImageToServer(imageResult);
        console.log("✅ Camera capture and upload successful");
      }
    } catch (error) {
      console.error("❌ Error taking picture:", error);
      alert("Cannot take picture. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Pick image from file system
   */
  const handlePickImage = async () => {
    try {
      console.log("🖼️ Starting image selection");
      setIsLoading(true);

      const imageResult = await cameraService.pickImageFromLibrary({
        quality: 0.8,
        allowsEditing: true,
        aspect: [4, 3],
      });

      if (imageResult) {
        setSelectedImage(imageResult);
        await uploadImageToServer(imageResult);
        console.log("✅ Image selection and upload successful");
      }
    } catch (error) {
      console.error("❌ Error selecting image:", error);
      alert("Cannot select image. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Upload image to server
   */
  const uploadImageToServer = async (imageInfo) => {
    try {
      setUploadProgress(0);
      console.log("🚀 Starting image upload");

      const result = await uploadImage(imageInfo, (progress) => {
        setUploadProgress(progress);
        console.log(`📊 Upload progress: ${progress}%`);
      });

      if (result.success) {
        console.log("✅ Image upload successful");
      } else {
        alert(`Upload error: ${result.error || "Cannot upload image"}`);
      }
    } catch (error) {
      console.error("❌ Image upload error:", error);
      alert("Cannot upload image to server");
    }
  };

  /**
   * Segment image using AI
   */
  const handleSegmentImage = async () => {
    if (!selectedImage) {
      alert(
        "No image available. Please capture or select an image before segmentation."
      );
      return;
    }

    try {
      console.log("🔍 Starting image segmentation");
      setSegmenting(true);

      // Clean up previous blob URL if exists
      if (segmentationResult?.success && segmentationResult.data.segmentation_mask) {
        revokeBlobUrl(segmentationResult.data.segmentation_mask);
      }

      const response = await sendSegmentRequest(selectedImage);

      setSegmentationResult(response);
      console.log("✅ Image segmentation completed");
    } catch (error) {
      console.error("❌ Image segmentation error:", error);
      setSegmentationResult({
        success: false,
        error: "Cannot segment image. Please try again.",
      });
    } finally {
      setSegmenting(false);
    }
  };

  /**
   * Download segmentation mask
   */
  const handleDownloadMask = () => {
    if (segmentationResult?.success) {
      const { segmentation_mask, blob } = segmentationResult.data;
      // Use blob if available, otherwise use the blob URL
      downloadSegmentationMask(blob || segmentation_mask, 'segmentation_mask.png');
    }
  };

  /**
   * Remove image and reset state
   */
  const handleRemoveImage = () => {
    if (
      window.confirm("Do you want to remove the image and segmentation results?")
    ) {
      // Clean up blob URL before removing
      if (segmentationResult?.success && segmentationResult.data.segmentation_mask) {
        revokeBlobUrl(segmentationResult.data.segmentation_mask);
      }
      
      setSelectedImage(null);
      setSegmentationResult(null);
      setUploadProgress(0);
      console.log("🗑️ Image removed and state reset");
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="min-h-screen pb-8">
        <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-blue-900 mb-2">
              AI Image Segmentation
            </h1>
            <p className="text-blue-600 text-lg">
              Upload an image to get AI-powered segmentation analysis
            </p>
          </div>

          {/* Image Container */}
          <div className="w-full h-[32rem] rounded-3xl overflow-hidden bg-blue-50 mb-8 relative flex items-center justify-center shadow-lg border-2 border-blue-200">
            {selectedImage ? (
              <>
                <img
                  src={selectedImage.uri}
                  alt="Selected"
                  className="w-full h-full object-cover"
                />
                <button
                  className="absolute top-6 right-6 bg-blue-600 hover:bg-blue-700 transition-colors duration-200 rounded-full w-12 h-12 flex items-center justify-center shadow-lg"
                  onClick={handleRemoveImage}
                >
                  <span className="text-white text-lg">×</span>
                </button>
              </>
            ) : (
              <div className="text-center p-8">
                <div className="bg-blue-100 w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-7xl">🎯</span>
                </div>
                <p className="text-2xl font-bold text-blue-900 mb-3">
                  No image selected
                </p>
                <p className="text-blue-600 leading-relaxed text-lg max-w-md mx-auto">
                  Capture or select an image to start segmentation
                </p>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-blue-200 mb-8">
              <p className="text-sm font-semibold text-blue-900 mb-4 text-center">
                Uploading: {uploadProgress}%
              </p>
              <div className="w-full bg-blue-100 rounded-full h-4 overflow-hidden">
                <div
                  className="bg-blue-600 h-4 rounded-full transition-all duration-500"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
            <button
              className="flex items-center justify-center px-10 py-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold rounded-2xl shadow-lg transition-all duration-200 disabled:cursor-not-allowed"
              onClick={handleTakePicture}
              disabled={isLoading}
            >
              <span className="text-3xl mr-4">📷</span>
              <span className="text-lg">Take Photo</span>
            </button>

            <button
              className="flex items-center justify-center px-10 py-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold rounded-2xl shadow-lg transition-all duration-200 disabled:cursor-not-allowed"
              onClick={handlePickImage}
              disabled={isLoading}
            >
              <span className="text-3xl mr-4">🖼️</span>
              <span className="text-lg">Gallery</span>
            </button>
          </div>

          {/* Segment Button */}
          {selectedImage && (
            <button
              className={`w-full flex items-center justify-center px-12 py-7 rounded-2xl font-bold text-xl shadow-lg transition-all duration-200 mb-8 ${
                segmenting
                  ? "bg-gray-400 cursor-not-allowed text-white"
                  : "bg-blue-600 hover:bg-blue-700 text-white"
              }`}
              onClick={handleSegmentImage}
              disabled={segmenting}
            >
              {segmenting ? (
                <>
                  <div className="animate-spin w-7 h-7 border-4 border-white border-t-transparent rounded-full mr-4"></div>
                  <span className="text-lg">Segmenting Image...</span>
                </>
              ) : (
                <>
                  <span className="text-4xl mr-4">🎯</span>
                  <span>AI Image Segmentation</span>
                </>
              )}
            </button>
          )}

          {/* Segmentation Result */}
          {segmentationResult && (
            <div className="bg-white rounded-3xl p-10 shadow-lg border-2 border-blue-200 mb-8">
              <div className="flex items-center justify-center mb-8">
                <div
                  className={`w-16 h-16 rounded-full flex items-center justify-center mr-4 ${
                    segmentationResult.success ? "bg-blue-100" : "bg-red-100"
                  }`}
                >
                  <span className="text-4xl">
                    {segmentationResult.success ? "✅" : "❌"}
                  </span>
                </div>
                <h3 className="text-3xl font-bold text-blue-900">
                  Segmentation Results
                </h3>
              </div>

              {segmentationResult.success ? (
                <div className="text-center">
                  <div className="bg-blue-50 rounded-2xl p-6 mb-6">
                    <h4 className="text-3xl font-bold text-blue-900 mb-6">
                      Segmentation Overlay
                    </h4>

                    {/* Overlay Controls */}
                    <div className="bg-white rounded-xl p-4 mb-6 border-2 border-blue-200">
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-4">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={showOverlay}
                            onChange={(e) => setShowOverlay(e.target.checked)}
                            className="w-5 h-5 text-blue-600"
                          />
                          <span className="font-semibold text-blue-900">Show Overlay</span>
                        </label>
                        
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-blue-600">Opacity:</span>
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.1"
                            value={overlayOpacity}
                            onChange={(e) => setOverlayOpacity(parseFloat(e.target.value))}
                            className="w-24"
                          />
                          <span className="text-sm font-bold text-blue-900 w-10">
                            {Math.round(overlayOpacity * 100)}%
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Image with Overlay */}
                    <div className="bg-white rounded-xl p-6 mb-6 border-2 border-blue-200">
                      <div className="relative inline-block max-w-full">
                        {/* Original Image */}
                        <img
                          src={selectedImage.uri}
                          alt="Original Image"
                          className="max-w-full max-h-96 rounded-lg shadow-md"
                        />
                        
                        {/* Segmentation Mask Overlay */}
                        {showOverlay && (
                          <img
                            id="result-image"
                            src={segmentationResult.data.segmentation_mask}
                            alt="Segmentation Mask"
                            className="absolute top-0 left-0 w-full h-full rounded-lg object-cover"
                            style={{ 
                              opacity: overlayOpacity,
                              mixBlendMode: 'multiply' // Creates a nice overlay effect
                            }}
                          />
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <button
                        className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 px-8 py-4 rounded-2xl text-white font-bold transition-all duration-200 shadow-lg"
                        onClick={handleDownloadMask}
                      >
                        <span className="text-2xl">📥</span>
                        <span>Download Mask</span>
                      </button>
                      
                      <button
                        className="inline-flex items-center gap-3 bg-green-600 hover:bg-green-700 px-8 py-4 rounded-2xl text-white font-bold transition-all duration-200 shadow-lg"
                        onClick={() => {
                          // Reset overlay settings
                          setShowOverlay(true);
                          setOverlayOpacity(0.7);
                        }}
                      >
                        <span className="text-2xl">🔄</span>
                        <span>Reset View</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-blue-700 mb-6 text-lg">
                    {segmentationResult.error}
                  </p>
                  <button
                    className="px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all duration-200 shadow-lg"
                    onClick={handleSegmentImage}
                  >
                    🔄 Try Again
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="bg-white rounded-2xl p-10 text-center shadow-lg border-2 border-blue-200">
              <div className="animate-spin w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full mx-auto mb-6"></div>
              <p className="text-blue-900 font-bold text-xl mb-2">Processing</p>
              <p className="text-blue-600 text-sm">Please wait...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SegmentApp;