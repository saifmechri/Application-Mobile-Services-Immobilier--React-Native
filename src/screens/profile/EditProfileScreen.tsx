import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../context/AuthContext';
import { updateUserProfile } from '../../services/firebase/userService';
import { uploadImageToCloudinary } from '../../services/cloudinary/cloudinaryService';
import { Button, Input } from '../../components/common';

const EditProfileScreen: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigation = useNavigation();
  
  const [name, setName] = useState(user?.name || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhoneNumber(user.phoneNumber || '');
      setAvatar(user.avatar || '');
    }
  }, [user]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      await uploadAvatar(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      await uploadAvatar(result.assets[0].uri);
    }
  };

  const uploadAvatar = async (uri: string) => {
    try {
      setUploadingImage(true);
      const imageUrl = await uploadImageToCloudinary(uri);
      setAvatar(imageUrl);
      
      if (Platform.OS === 'web') {
        alert('✅ Photo mise à jour avec succès!');
      } else {
        Alert.alert('Succès', 'Photo mise à jour avec succès!');
      }
    } catch (error) {
      console.error('Error uploading avatar:', error);
      if (Platform.OS === 'web') {
        alert('❌ Erreur lors du téléchargement de la photo');
      } else {
        Alert.alert('Erreur', 'Impossible de télécharger la photo');
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    if (!name.trim()) {
      if (Platform.OS === 'web') {
        alert('Le nom est requis');
      } else {
        Alert.alert('Erreur', 'Le nom est requis');
      }
      return;
    }

    try {
      setLoading(true);
      
      const updates: any = {
        name: name.trim(),
      };
      
      if (phoneNumber.trim()) {
        updates.phoneNumber = phoneNumber.trim();
      }
      
      if (avatar) {
        updates.avatar = avatar;
      }
      
      await updateUserProfile(user.id, updates);

      // Refresh user data in context
      if (refreshUser) {
        await refreshUser();
      }

      if (Platform.OS === 'web') {
        alert('✅ Profil mis à jour avec succès!');
        navigation.goBack();
      } else {
        Alert.alert(
          'Succès',
          'Votre profil a été mis à jour avec succès!',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      if (Platform.OS === 'web') {
        alert('❌ Erreur: ' + (error.message || 'Impossible de mettre à jour le profil'));
      } else {
        Alert.alert('Erreur', error.message || 'Impossible de mettre à jour le profil');
      }
    } finally {
      setLoading(false);
    }
  };

  const showImageOptions = () => {
    if (Platform.OS === 'web') {
      pickImage();
    } else {
      Alert.alert(
        'Photo de profil',
        'Choisissez une option',
        [
          { text: 'Prendre une photo', onPress: takePhoto },
          { text: 'Choisir de la galerie', onPress: pickImage },
          { text: 'Annuler', style: 'cancel' },
        ]
      );
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.avatarSection}>
          <TouchableOpacity 
            onPress={showImageOptions}
            disabled={uploadingImage}
          >
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>
                  {name?.charAt(0).toUpperCase() || '?'}
                </Text>
              </View>
            )}
            <View style={styles.editBadge}>
              <Text style={styles.editBadgeText}>
                {uploadingImage ? '⏳' : '📷'}
              </Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.avatarHint}>
            Toucher pour changer la photo
          </Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Nom complet"
            value={name}
            onChangeText={setName}
            placeholder="Votre nom"
          />

          <Input
            label="Email"
            value={user?.email}
            editable={false}
            placeholder="Email"
            style={styles.disabledInput}
          />
          <Text style={styles.hint}>
            L'email ne peut pas être modifié
          </Text>

          <Input
            label="Téléphone"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            placeholder="+33 6 12 34 56 78"
            keyboardType="phone-pad"
          />

          <View style={styles.buttonContainer}>
            <Button
              title="Annuler"
              variant="outline"
              onPress={() => navigation.goBack()}
              style={styles.button}
            />
            <Button
              title="Enregistrer"
              onPress={handleSave}
              loading={loading}
              disabled={uploadingImage}
              style={styles.button}
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  content: {
    padding: 20,
  },
  avatarSection: {
    alignItems: 'center',
    marginVertical: 32,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 48,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#F2F2F7',
  },
  editBadgeText: {
    fontSize: 18,
  },
  avatarHint: {
    marginTop: 12,
    fontSize: 14,
    color: '#8E8E93',
  },
  form: {
    gap: 16,
  },
  disabledInput: {
    backgroundColor: '#E5E5EA',
    opacity: 0.6,
  },
  hint: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: -12,
    marginLeft: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  button: {
    flex: 1,
  },
});

export default EditProfileScreen;
