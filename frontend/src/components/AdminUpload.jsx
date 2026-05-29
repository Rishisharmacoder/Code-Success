import { NavLink, useParams } from 'react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import axiosClient from '../utils/axiosClient';
import AppLayout from './layout/AppLayout';
import Icon from './ui/Icon';

function AdminUpload(){
    
    const {problemId}  = useParams();
    
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadedVideo, setUploadedVideo] = useState(null);
    
      const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
        reset,
        setError,
        clearErrors
      } = useForm();
    
      const selectedFile = watch('videoFile')?.[0];
    
      // Upload video to Cloudinary
      const onSubmit = async (data) => {
        const file = data.videoFile[0];
        
        setUploading(true);
        setUploadProgress(0);
        clearErrors();
    
        try {
          // Step 1: Get upload signature from backend
          const signatureResponse = await axiosClient.get(`/video/create/${problemId}`);
          const { signature, timestamp, public_id, api_key, cloud_name, upload_url } = signatureResponse.data;
    
          // Step 2: Create FormData for Cloudinary upload
          const formData = new FormData();
          formData.append('file', file);
          formData.append('signature', signature);
          formData.append('timestamp', timestamp);
          formData.append('public_id', public_id);
          formData.append('api_key', api_key);
    
          // Step 3: Upload directly to Cloudinary
          const uploadResponse = await axios.post(upload_url, formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
            onUploadProgress: (progressEvent) => {
              const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
              setUploadProgress(progress);
            },
          });
    
          const cloudinaryResult = uploadResponse.data;
    
          // Step 4: Save video metadata to backend
          const metadataResponse = await axiosClient.post('/video/save', {
            problemId:problemId,
            cloudinaryPublicId: cloudinaryResult.public_id,
            secureUrl: cloudinaryResult.secure_url,
            duration: cloudinaryResult.duration,
          });
    
          setUploadedVideo(metadataResponse.data.videoSolution);
          reset(); // Reset form after successful upload
          
        } catch (err) {
          console.error('Upload error:', err);
          setError('root', {
            type: 'manual',
            message: err.response?.data?.message || 'Upload failed. Please try again.'
          });
        } finally {
          setUploading(false);
          setUploadProgress(0);
        }
      };
    
      // Format file size
      const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
      };
    
      // Format duration
      const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
      };
    
      return (
        <AppLayout>
          <div className="mb-6 flex items-center gap-2 max-w-lg">
            <NavLink to="/admin/video" className="text-on-surface-variant hover:text-primary">
              <Icon name="arrow_back" size={20} />
            </NavLink>
            <h1 className="text-headline-xl">Upload Video</h1>
          </div>
          <div className="cs-card max-w-lg">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="w-full">
                  <label className="cs-label">Choose video file</label>
                  <input
                    type="file"
                    accept="video/*"
                    {...register('videoFile', {
                      required: 'Please select a video file',
                      validate: {
                        isVideo: (files) => {
                          if (!files || !files[0]) return 'Please select a video file';
                          const file = files[0];
                          return file.type.startsWith('video/') || 'Please select a valid video file';
                        },
                        fileSize: (files) => {
                          if (!files || !files[0]) return true;
                          const file = files[0];
                          const maxSize = 100 * 1024 * 1024; // 100MB
                          return file.size <= maxSize || 'File size must be less than 100MB';
                        }
                      }
                    })}
                    className="w-full text-body-md text-on-surface"
                    disabled={uploading}
                  />
                  {errors.videoFile && (
                      <span className="text-code-sm text-error">{errors.videoFile.message}</span>
                  )}
                </div>

                {selectedFile && (
                  <div className="rounded border border-secondary/30 bg-secondary/10 p-3 text-body-md">
                      <p className="font-medium">{selectedFile.name}</p>
                      <p className="text-code-sm text-on-surface-variant">Size: {formatFileSize(selectedFile.size)}</p>
                  </div>
                )}

                {uploading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-code-sm">
                      <span>Uploading...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-1 rounded-full bg-surface-container-highest overflow-hidden">
                      <div className="h-full bg-primary transition-all" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  </div>
                )}

                {errors.root && (
                  <p className="text-error text-body-md">{errors.root.message}</p>
                )}

                {uploadedVideo && (
                  <div className="rounded border border-primary/30 bg-primary/10 p-3 text-body-md">
                      <p className="text-primary font-medium">Upload successful</p>
                      <p className="text-code-sm">Duration: {formatDuration(uploadedVideo.duration)}</p>
                  </div>
                )}

                  <button type="submit" disabled={uploading} className="cs-btn w-full">
                    {uploading ? 'Uploading...' : 'Upload Video'}
                  </button>
              </form>
          </div>
        </AppLayout>
    );
}


export default AdminUpload;