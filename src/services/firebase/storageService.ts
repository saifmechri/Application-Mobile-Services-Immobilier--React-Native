import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../../config/firebase';

// Upload a single image
export const uploadImage = async (uri: string, folder: string, fileName: string): Promise<string> => {
  try {
    // Fetch the image from URI
    const response = await fetch(uri);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.statusText}`);
    }
    const blob = await response.blob();

    // Create a reference to the file location
    const storageRef = ref(storage, `${folder}/${fileName}`);

    // Upload the file
    await uploadBytes(storageRef, blob);

    // Get the download URL
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  } catch (error: any) {
    console.error('Error uploading image:', error);
    if (error.code === 'storage/unauthorized') {
      throw new Error('Firebase Storage non activé. Veuillez activer Storage dans la console Firebase.');
    } else if (error.code === 'storage/unknown') {
      throw new Error('Erreur Storage: Vérifiez que Firebase Storage est activé et configuré.');
    }
    throw error;
  }
};

// Upload multiple images
export const uploadImages = async (uris: string[], folder: string): Promise<string[]> => {
  try {
    const uploadPromises = uris.map((uri, index) => {
      const fileName = `${Date.now()}_${index}.jpg`;
      return uploadImage(uri, folder, fileName);
    });

    return await Promise.all(uploadPromises);
  } catch (error: any) {
    console.error('Error uploading images:', error);
    if (error.message?.includes('Firebase Storage')) {
      throw error; // Re-throw our custom error messages
    }
    throw new Error('Erreur lors du téléchargement des images. Vérifiez Firebase Storage.');
  }
};

// Delete an image
export const deleteImage = async (imageUrl: string): Promise<void> => {
  try {
    const imageRef = ref(storage, imageUrl);
    await deleteObject(imageRef);
  } catch (error) {
    console.error('Error deleting image:', error);
    throw error;
  }
};

// Delete multiple images
export const deleteImages = async (imageUrls: string[]): Promise<void> => {
  const deletePromises = imageUrls.map(url => deleteImage(url));
  await Promise.all(deletePromises);
};
