import React, { useState, useEffect } from 'react';

// Import services
import { cameraService } from '../services/CameraService';
import { uploadImage } from '../services/ImageUploadService';

const DemoApp = () => {
  // State for managing selected/captured images
  const [selectedImage, setSelectedImage] = useState(null);
  
  // State for managing loading status
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  
  // State for managing API data
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showResultModal, setShowResultModal] = useState(false);

  const handleTakePicture = async () => {
    try {
      console.log('📸 Starting camera capture');
      setIsLoading(true);
      
      const imageResult = await cameraService.takePicture({
        quality: 0.8,
        allowsEditing: true,
        aspect: [4, 3],
      });
      
      if (imageResult) {
        setSelectedImage(imageResult);
        await uploadImageToServer(imageResult);
        console.log('✅ Camera capture and upload successful');
      }
    } catch (error) {
      console.error('❌ Error taking picture:', error);
      alert('Cannot take picture. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Pick image from file system
   */
  const handlePickImage = async () => {
    try {
      console.log('🖼️ Starting image selection');
      setIsLoading(true);
      
      const imageResult = await cameraService.pickImageFromLibrary({
        quality: 0.8,
        allowsEditing: true,
        aspect: [4, 3],
      });
      
      if (imageResult) {
        setSelectedImage(imageResult);
        await uploadImageToServer(imageResult);
        console.log('✅ Image selection and upload successful');
      }
    } catch (error) {
      console.error('❌ Error selecting image:', error);
      alert('Cannot select image. Please try again.');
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
      console.log('🚀 Starting image upload');
      
      const result = await uploadImage(imageInfo, (progress) => {
        setUploadProgress(progress);
        console.log(`📊 Upload progress: ${progress}%`);
      });
      
      if (result.success) {
        console.log('✅ Image upload successful');
      } else {
        alert(`Upload error: ${result.error || 'Cannot upload image'}`);
      }
    } catch (error) {
      console.error('❌ Image upload error:', error);
      alert('Cannot upload image to server');
    }
  };

  /**
   * Analyze image (simulate AI analysis)
   */
  const handleAnalyzeImage = async () => {
    if (!selectedImage) {
      alert('No image available. Please capture or select an image before analysis.');
      return;
    }

    try {
      console.log('🔍 Starting image analysis');
      setAnalyzing(true);
      
      // Simulate API call (replace with real API)
      await new Promise(resolve => setTimeout(resolve, 3000)); // Simulate processing time
      
      // Mock analysis result
      const mockAnalysisResult = {
        success: true,
        data: {
          result: 'Image analyzed successfully with high confidence',
          confidence: 95,
          category: 'High quality image',
          details: 'Image has appropriate brightness, not blurry, good angle',
          recommendations: [
            'Maintain current image quality',
            'Could increase contrast slightly',
            'Color balance is good'
          ],
          timestamp: new Date().toISOString()
        }
      };
      
      setAnalysisResult(mockAnalysisResult);
      console.log('✅ Image analysis completed');
      
    } catch (error) {
      console.error('❌ Image analysis error:', error);
      setAnalysisResult({
        success: false,
        error: 'Cannot analyze image. Please try again.'
      });
    } finally {
      setAnalyzing(false);
    }
  };

  /**
   * Remove image and reset state
   */
  const handleRemoveImage = () => {
    if (window.confirm('Do you want to remove the image and analysis results?')) {
      setSelectedImage(null);
      setAnalysisResult(null);
      setUploadProgress(0);
      console.log('🗑️ Image removed and state reset');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="min-h-screen pb-8">
        <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">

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
                  <span className="text-7xl">🖼️</span>
                </div>
                <p className="text-2xl font-bold text-blue-900 mb-3">No image selected</p>
                <p className="text-blue-600 leading-relaxed text-lg max-w-md mx-auto">
                  Capture or select an image to start analysis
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

          {/* Analyze Button */}
          {selectedImage && (
            <button
              className={`w-full flex items-center justify-center px-12 py-7 rounded-2xl font-bold text-xl shadow-lg transition-all duration-200 mb-8 ${
                analyzing
                  ? 'bg-gray-400 cursor-not-allowed text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
              onClick={handleAnalyzeImage}
              disabled={analyzing}
            >
              {analyzing ? (
                <>
                  <div className="animate-spin w-7 h-7 border-4 border-white border-t-transparent rounded-full mr-4"></div>
                  <span className="text-lg">Analyzing Image...</span>
                </>
              ) : (
                <>
                  <span className="text-4xl mr-4">🔍</span>
                  <span>AI Image Analysis</span>
                </>
              )}
            </button>
          )}

          {/* Analysis Result */}
          {analysisResult && (
            <div className="bg-white rounded-3xl p-10 shadow-lg border-2 border-blue-200 mb-8">
              <div className="flex items-center justify-center mb-8">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mr-4 ${analysisResult.success ? 'bg-blue-100' : 'bg-red-100'}`}>
                  <span className="text-4xl">
                    {analysisResult.success ? '✅' : '❌'}
                  </span>
                </div>
                <h3 className="text-3xl font-bold text-blue-900">Analysis Results</h3>
              </div>

              {analysisResult.success ? (
                <div className="text-center">
                  <div className="bg-blue-50 rounded-2xl p-6 mb-6">
                    <h4 className="text-3xl font-bold text-blue-900 mb-3">
                      {analysisResult.data.category}
                    </h4>
                    <p className="text-blue-700 mb-4 leading-relaxed text-lg">
                      {analysisResult.data.result}
                    </p>
                    <div className="inline-flex items-center gap-2 bg-white px-6 py-3 rounded-full shadow-md border-2 border-blue-200">
                      <span className="text-sm font-semibold text-blue-600">Confidence:</span>
                      <span className="text-2xl font-bold text-blue-900">
                        {analysisResult.data.confidence}%
                      </span>
                    </div>
                  </div>

                  <button
                    className="inline-flex items-center px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all duration-200 shadow-lg"
                    onClick={() => setShowResultModal(true)}
                  >
                    <span className="text-2xl mr-3">👁️</span>
                    <span className="text-lg">View Full Details</span>
                  </button>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-blue-700 mb-6 text-lg">{analysisResult.error}</p>
                  <button
                    className="px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all duration-200 shadow-lg"
                    onClick={handleAnalyzeImage}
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

      {/* Detail Result Modal */}
      {showResultModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowResultModal(false)}>
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center p-6 bg-blue-600 border-b-2 border-blue-700">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <span>📋</span>
                Result Details
              </h2>
              <button
                className="p-2 hover:bg-blue-700 rounded-full transition-colors duration-200"
                onClick={() => setShowResultModal(false)}
              >
                <span className="text-2xl text-white">×</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-blue-50">
              {analysisResult?.data && (
                <>
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                      <span>📊</span>
                      Analysis Information
                    </h3>
                    <div className="bg-white p-5 rounded-2xl shadow-md border-2 border-blue-200">
                      <div className="grid gap-4">
                        <div>
                          <span className="text-sm font-semibold text-blue-600 block mb-1">Type:</span>
                          <span className="text-blue-900 font-medium">{analysisResult.data.category}</span>
                        </div>
                        <div>
                          <span className="text-sm font-semibold text-blue-600 block mb-1">Result:</span>
                          <span className="text-blue-900">{analysisResult.data.result}</span>
                        </div>
                        <div>
                          <span className="text-sm font-semibold text-blue-600 block mb-1">Confidence:</span>
                          <div className="flex items-center gap-3">
                            <div className="flex-1 bg-blue-100 rounded-full h-3 overflow-hidden">
                              <div
                                className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                                style={{ width: `${analysisResult.data.confidence}%` }}
                              ></div>
                            </div>
                            <span className="text-blue-900 font-bold">{analysisResult.data.confidence}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                      <span>📝</span>
                      Details
                    </h3>
                    <div className="bg-white p-5 rounded-2xl border-2 border-blue-200">
                      <p className="text-blue-900 leading-relaxed">{analysisResult.data.details}</p>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                      <span>💡</span>
                      Recommendations
                    </h3>
                    <div className="space-y-3">
                      {analysisResult.data.recommendations?.map((rec, index) => (
                        <div key={index} className="bg-white p-4 rounded-xl shadow-md border-l-4 border-blue-600">
                          <p className="text-blue-900 flex items-start gap-2">
                            <span className="text-blue-600 mt-1">•</span>
                            <span>{rec}</span>
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="p-6 bg-white border-t-2 border-blue-200">
              <button
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-2xl transition-colors duration-200 shadow-lg"
                onClick={() => setShowResultModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default DemoApp;