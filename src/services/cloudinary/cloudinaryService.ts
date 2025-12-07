// Cloudinary image upload service (free alternative to Firebase Storage)
// Sign up at: https://cloudinary.com (free tier: 25GB storage, 25GB bandwidth/month)

const CLOUDINARY_CLOUD_NAME = 'dwb0phrnw';
const CLOUDINARY_UPLOAD_PRESET = 'immo_app';

interface CloudinaryResponse {
  secure_url: string;
  public_id: string;
  url: string;
}

// Upload a single image to Cloudinary
export const uploadImageToCloudinary = async (uri: string): Promise<string> => {
  try {
    console.log('Uploading image from URI:', uri);
    
    // Create form data
    const formData = new FormData();
    
    // Handle mobile URIs differently
    if (uri.startsWith('file://') || uri.startsWith('content://')) {
      // For React Native mobile, create a file object
      const filename = uri.split('/').pop() || 'photo.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      
      formData.append('file', {
        uri: uri,
        type: type,
        name: filename,
      } as any);
    } else {
      // For web, fetch and convert to blob
      const response = await fetch(uri);
      if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.statusText}`);
      }
      const blob = await response.blob();
      formData.append('file', blob as any);
    }
    
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', 'immo-app'); // Organize images in folder

    console.log('Uploading to Cloudinary...');
    
    // Upload to Cloudinary
    const uploadResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!uploadResponse.ok) {
      const errorData = await uploadResponse.text();
      console.error('Cloudinary error:', errorData);
      throw new Error('Failed to upload to Cloudinary');
    }

    const data: CloudinaryResponse = await uploadResponse.json();
    console.log('Upload successful:', data.secure_url);
    return data.secure_url;
  } catch (error: any) {
    console.error('Error uploading image to Cloudinary:', error);
    throw new Error('Erreur lors du téléchargement de l\'image. Veuillez réessayer.');
  }
};

// Upload multiple images to Cloudinary
export const uploadImagesToCloudinary = async (uris: string[]): Promise<string[]> => {
  try {
    const uploadPromises = uris.map(uri => uploadImageToCloudinary(uri));
    return await Promise.all(uploadPromises);
  } catch (error: any) {
    console.error('Error uploading images to Cloudinary:', error);
    throw error;
  }
};

// Delete an image from Cloudinary
export const deleteImageFromCloudinary = async (imageUrl: string): Promise<void> => {
  try {
    // Extract public_id from URL
    const urlParts = imageUrl.split('/');
    const publicIdWithExt = urlParts[urlParts.length - 1];
    const publicId = publicIdWithExt.split('.')[0];

    // Note: Deletion requires authentication with API key/secret
    // For a production app, implement this on the backend
    console.log('Delete image public_id:', publicId);
    // For now, we'll just skip deletion (images stay in Cloudinary)
  } catch (error) {
    console.error('Error deleting image from Cloudinary:', error);
  }
};

// Delete multiple images from Cloudinary
export const deleteImagesFromCloudinary = async (imageUrls: string[]): Promise<void> => {
  const deletePromises = imageUrls.map(url => deleteImageFromCloudinary(url));
  await Promise.all(deletePromises);
};

/*
SETUP INSTRUCTIONS:
1. Go to https://cloudinary.com and create a free account
2. From your dashboard, note your "Cloud Name"
3. Go to Settings > Upload > Upload Presets
4. Create a new unsigned upload preset (or use an existing one)
5. Replace CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET above

Free tier includes:
- 25 GB storage
- 25 GB bandwidth per month
- 25,000 transformations per month
- Perfect for development and small apps!
*/
