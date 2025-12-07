import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { AddStackParamList } from '../../navigation/RootNavigator';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../context/AuthContext';
import { Property, PropertyType, PropertyStatus, PropertyApprovalStatus } from '../../types';
import { createProperty, updateProperty, getPropertyById } from '../../services/firebase/propertyService';
import { uploadImagesToCloudinary } from '../../services/cloudinary/cloudinaryService';
import { Button, Input } from '../../components/common';
import { getListingPrice } from '../../services/stripe/paymentService';

const AddPropertyScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation();
  const route = useRoute<RouteProp<AddStackParamList, 'AddProperty'>>();
  const propertyId = route.params?.propertyId;
  const isEditMode = !!propertyId;
  
  const [step, setStep] = useState(1); // 1: Details, 2: Images, 3: Payment
  const [loadingProperty, setLoadingProperty] = useState(isEditMode);

  // Property details
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [surface, setSurface] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [propertyType, setPropertyType] = useState<PropertyType>(PropertyType.APARTMENT);
  const [propertyStatus, setPropertyStatus] = useState<PropertyStatus>(PropertyStatus.FOR_SALE);
  const [priceUnit, setPriceUnit] = useState<'month' | 'year'>('month');
  
  // Location
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [region, setRegion] = useState('');
  const [country, setCountry] = useState('');
  const [latitude, setLatitude] = useState(0);
  const [longitude, setLongitude] = useState(0);
  
  // Images
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  
  // Payment
  const [listingType, setListingType] = useState<'basic' | 'standard' | 'premium'>('basic');
  const [cardComplete, setCardComplete] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load existing property data if in edit mode
  useEffect(() => {
    const loadProperty = async () => {
      if (!propertyId) return;
      
      try {
        setLoadingProperty(true);
        const property = await getPropertyById(propertyId);
        
        if (!property) {
          Alert.alert('Erreur', 'Propri\u00e9t\u00e9 introuvable');
          navigation.goBack();
          return;
        }
        
        // Populate form with existing data
        setTitle(property.title);
        setDescription(property.description);
        setPrice(property.price.toString());
        setSurface(property.surface.toString());
        setBedrooms(property.bedrooms?.toString() || '');
        setBathrooms(property.bathrooms?.toString() || '');
        setPropertyType(property.type);
        setPropertyStatus(property.status);
        setPriceUnit(property.priceUnit || 'month');
        setAddress(property.location.address);
        setCity(property.location.city);
        setRegion(property.location.region);
        setCountry(property.location.country);
        setLatitude(property.location.latitude || 0);
        setLongitude(property.location.longitude || 0);
        setSelectedImages(property.images || []);
        setListingType(property.featured ? 'premium' : 'basic');
      } catch (error) {
        console.error('Error loading property:', error);
        Alert.alert('Erreur', 'Impossible de charger la propri\u00e9t\u00e9');
        navigation.goBack();
      } finally {
        setLoadingProperty(false);
      }
    };
    
    loadProperty();
  }, [propertyId]);

  const pickImages = async () => {
    try {
      // Request permissions on mobile
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Permission requise',
            'Nous avons besoin d\'accéder à votre galerie pour sélectionner des photos.'
          );
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 0.8,
        selectionLimit: 10,
      });

      if (!result.canceled) {
        const uris = result.assets.map(asset => asset.uri);
        setSelectedImages([...selectedImages, ...uris].slice(0, 10));
        
        if (Platform.OS !== 'web') {
          Alert.alert('Succès', `${result.assets.length} photo(s) ajoutée(s)`);
        }
      }
    } catch (error) {
      console.error('Error picking images:', error);
      Alert.alert('Erreur', 'Impossible de sélectionner les photos. Veuillez réessayer.');
    }
  };

  const takePhoto = async () => {
    try {
      // Request camera permissions on mobile
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Permission requise',
            'Nous avons besoin d\'accéder à votre caméra pour prendre des photos.'
          );
          return;
        }
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });

      if (!result.canceled) {
        setSelectedImages([...selectedImages, result.assets[0].uri]);
        
        if (Platform.OS !== 'web') {
          Alert.alert('Succès', 'Photo ajoutée');
        }
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Erreur', 'Impossible de prendre la photo. Veuillez réessayer.');
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
  };

  const validateStep1 = (): boolean => {
    if (!title || !description || !price || !surface) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs requis');
      return false;
    }
    if (parseFloat(price) <= 0 || parseFloat(surface) <= 0) {
      Alert.alert('Erreur', 'Le prix et la surface doivent être supérieurs à 0');
      return false;
    }
    if (!address || !city || !region || !country) {
      Alert.alert('Erreur', 'Veuillez remplir l\'adresse complète (adresse, ville, région, pays)');
      return false;
    }
    return true;
  };

  const validateStep2 = (): boolean => {
    // Images are optional - we'll use placeholders if none selected
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handlePaymentAndPublish = async () => {
    if (!user) {
      Alert.alert('Erreur', 'Vous devez être connecté');
      return;
    }

    // On web, directly create property without payment
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(
        'Mode Démo Web\n\n' +
        'Le paiement Stripe ne fonctionne que sur l\'application mobile.\n' +
        'En mode web, l\'annonce sera créée gratuitement pour la démo.\n\n' +
        'Voulez-vous continuer ?'
      );
      
      if (confirmed) {
        setLoading(true);
        await saveProperty();
      }
    } else {
      setLoading(true);
      Alert.alert(
        'Mode Démo',
        'L\'annonce sera créée gratuitement pour la démo.',
        [
          { text: 'Annuler', style: 'cancel', onPress: () => setLoading(false) },
          { text: 'Continuer', onPress: () => saveProperty() },
        ]
      );
    }
  };

  const saveProperty = async () => {
    try {
      // Upload images (or use existing/placeholder)
      let imageUrls: string[] = [];
      
      // Check if we have new images to upload (local URIs start with file:// or blob:)
      const hasNewImages = selectedImages.some(img => 
        img.startsWith('file://') || img.startsWith('blob:') || !img.startsWith('http')
      );
      
      if (hasNewImages) {
        // Filter only new images to upload
        const newImages = selectedImages.filter(img => 
          img.startsWith('file://') || img.startsWith('blob:') || !img.startsWith('http')
        );
        const existingImages = selectedImages.filter(img => img.startsWith('http'));
        
        try {
          const uploadedUrls = await uploadImagesToCloudinary(newImages);
          imageUrls = [...existingImages, ...uploadedUrls];
        } catch (uploadError) {
          console.error('Error uploading images:', uploadError);
          // Keep existing images if upload fails
          imageUrls = existingImages.length > 0 ? existingImages : [
            'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800'
          ];
        }
      } else {
        // Use existing images
        imageUrls = selectedImages.length > 0 ? selectedImages : [
          'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800'
        ];
      }

      const propertyData: Omit<Property, 'id' | 'createdAt' | 'updatedAt'> = {
        userId: user!.id,
        title,
        description,
        type: propertyType,
        status: propertyStatus,
        approvalStatus: PropertyApprovalStatus.PENDING,
        price: parseFloat(price),
        ...(propertyStatus === PropertyStatus.FOR_RENT && priceUnit ? { priceUnit } : {}),
        surface: parseFloat(surface),
        bedrooms: bedrooms ? parseInt(bedrooms) : undefined,
        bathrooms: bathrooms ? parseInt(bathrooms) : undefined,
        images: imageUrls.length > 0 ? imageUrls : ['https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800'],
        location: {
          address,
          city,
          region,
          country,
          latitude,
          longitude,
        },
        featured: listingType === 'premium',
      };

      if (isEditMode && propertyId) {
        // Update existing property
        await updateProperty(propertyId, propertyData);
      } else {
        // Create new property
        await createProperty(propertyData);
      }

      setLoading(false);
      
      // Show success message based on platform
      if (Platform.OS === 'web') {
        alert(isEditMode ? 
          '✅ Succès !\n\nVotre annonce a été mise à jour avec succès !' :
          '✅ Annonce soumise !\n\nVotre annonce a été soumise pour validation.\nElle sera visible après approbation par un administrateur.'
        );
        if (!isEditMode) resetForm();
        navigation.goBack();
      } else {
        Alert.alert(
          'Succès',
          isEditMode ? 
            'Votre annonce a été mise à jour avec succès !' :
            'Votre annonce a été soumise pour validation.\nElle sera visible après approbation par un administrateur.',
          [{ text: 'OK', onPress: () => {
            if (!isEditMode) resetForm();
            navigation.goBack();
          }}]
        );
      }
    } catch (error: any) {
      console.error('Error publishing property:', error);
      setLoading(false);
      
      if (Platform.OS === 'web') {
        alert('❌ Erreur\n\n' + (error.message || 'Une erreur est survenue lors de la publication'));
      } else {
        Alert.alert('Erreur', error.message || 'Une erreur est survenue lors de la publication');
      }
    }
  };

  const resetForm = () => {
    setStep(1);
    setTitle('');
    setDescription('');
    setPrice('');
    setSurface('');
    setBedrooms('');
    setBathrooms('');
    setAddress('');
    setCity('');
    setRegion('');
    setSelectedImages([]);
  };

  if (loadingProperty) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Chargement...</Text>
      </View>
    );
  }

  const content = (
    <ScrollView style={styles.container}>
      {/* Progress Indicator */}
      <View style={styles.progressContainer}>
          <View style={[styles.progressStep, step >= 1 && styles.progressStepActive]}>
            <Text style={styles.progressNumber}>1</Text>
          </View>
          <View style={[styles.progressLine, step >= 2 && styles.progressLineActive]} />
          <View style={[styles.progressStep, step >= 2 && styles.progressStepActive]}>
            <Text style={styles.progressNumber}>2</Text>
          </View>
          <View style={[styles.progressLine, step >= 3 && styles.progressLineActive]} />
          <View style={[styles.progressStep, step >= 3 && styles.progressStepActive]}>
            <Text style={styles.progressNumber}>3</Text>
          </View>
        </View>

        {/* Step 1: Property Details */}
        {step === 1 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>{isEditMode ? 'Modifier le bien' : 'D\u00e9tails du bien'}</Text>

            <Input
              label="Titre de l'annonce"
              placeholder="Ex: Belle maison avec jardin"
              value={title}
              onChangeText={setTitle}
            />

            <Input
              label="Description"
              placeholder="Décrivez votre bien..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              style={styles.textArea}
            />

            <View style={styles.row}>
              <Input
                label="Prix (€)"
                placeholder="250000"
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
                containerStyle={styles.halfWidth}
              />
              <Input
                label="Surface (m²)"
                placeholder="120"
                value={surface}
                onChangeText={setSurface}
                keyboardType="numeric"
                containerStyle={styles.halfWidth}
              />
            </View>

            <View style={styles.row}>
              <Input
                label="Chambres"
                placeholder="3"
                value={bedrooms}
                onChangeText={setBedrooms}
                keyboardType="numeric"
                containerStyle={styles.halfWidth}
              />
              <Input
                label="Salles de bain"
                placeholder="2"
                value={bathrooms}
                onChangeText={setBathrooms}
                keyboardType="numeric"
                containerStyle={styles.halfWidth}
              />
            </View>

            <Text style={styles.label}>Type de bien</Text>
            <View style={styles.chipContainer}>
              {Object.values(PropertyType).map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.chip, propertyType === type && styles.chipSelected]}
                  onPress={() => setPropertyType(type)}
                >
                  <Text style={[styles.chipText, propertyType === type && styles.chipTextSelected]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Statut</Text>
            <View style={styles.chipContainer}>
              <TouchableOpacity
                style={[styles.chip, propertyStatus === PropertyStatus.FOR_SALE && styles.chipSelected]}
                onPress={() => setPropertyStatus(PropertyStatus.FOR_SALE)}
              >
                <Text style={[styles.chipText, propertyStatus === PropertyStatus.FOR_SALE && styles.chipTextSelected]}>
                  À vendre
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.chip, propertyStatus === PropertyStatus.FOR_RENT && styles.chipSelected]}
                onPress={() => setPropertyStatus(PropertyStatus.FOR_RENT)}
              >
                <Text style={[styles.chipText, propertyStatus === PropertyStatus.FOR_RENT && styles.chipTextSelected]}>
                  À louer
                </Text>
              </TouchableOpacity>
            </View>

            {/* Price Unit - Only show when FOR_RENT */}
            {propertyStatus === PropertyStatus.FOR_RENT && (
              <>
                <Text style={styles.label}>Période de location</Text>
                <View style={styles.chipContainer}>
                  <TouchableOpacity
                    style={[styles.chip, priceUnit === 'month' && styles.chipSelected]}
                    onPress={() => setPriceUnit('month')}
                  >
                    <Text style={[styles.chipText, priceUnit === 'month' && styles.chipTextSelected]}>
                      Par mois
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.chip, priceUnit === 'year' && styles.chipSelected]}
                    onPress={() => setPriceUnit('year')}
                  >
                    <Text style={[styles.chipText, priceUnit === 'year' && styles.chipTextSelected]}>
                      Par an
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            <Input
              label="Adresse"
              placeholder="123 Rue de la Paix"
              value={address}
              onChangeText={setAddress}
            />

            <View style={styles.row}>
              <Input
                label="Ville"
                placeholder="Paris"
                value={city}
                onChangeText={setCity}
                containerStyle={styles.halfWidth}
              />
              <Input
                label="Région"
                placeholder="Île-de-France"
                value={region}
                onChangeText={setRegion}
                containerStyle={styles.halfWidth}
              />
            </View>

            <Input
              label="Pays"
              placeholder="France"
              value={country}
              onChangeText={setCountry}
            />

            {/* Map Location Picker Button - Only on native */}
            {Platform.OS !== 'web' && (
              <TouchableOpacity
                style={styles.mapPickerButton}
                onPress={() => {
                (navigation as any).navigate('LocationPicker', {
                  initialLatitude: latitude || 36.8065,
                  initialLongitude: longitude || 10.1815,
                    onLocationSelect: (location: { latitude: number; longitude: number; address: string }) => {
                      setLatitude(location.latitude);
                      setLongitude(location.longitude);
                      if (!address) {
                        setAddress(location.address);
                      }
                    },
                  });
                }}
              >
                <Text style={styles.mapPickerIcon}>📍</Text>
                <View style={styles.mapPickerContent}>
                  <Text style={styles.mapPickerTitle}>
                    {latitude && longitude ? 'Modifier la position GPS' : 'Choisir la position sur la carte'}
                  </Text>
                  {latitude && longitude ? (
                    <Text style={styles.mapPickerCoords}>
                      {latitude.toFixed(6)}, {longitude.toFixed(6)}
                    </Text>
                  ) : (
                    <Text style={styles.mapPickerHint}>
                      Sélectionnez l'emplacement exact sur la carte
                    </Text>
                  )}
                </View>
                <Text style={styles.mapPickerArrow}>›</Text>
              </TouchableOpacity>
            )}

            <Button title="Suivant" onPress={handleNext} />
          </View>
        )}

        {/* Step 2: Images */}
        {step === 2 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Photos du bien</Text>
            <Text style={styles.subtitle}>Ajoutez jusqu'à 10 photos (optionnel sur web)</Text>
            
            {Platform.OS === 'web' && selectedImages.length === 0 && (
              <View style={styles.webImageNotice}>
                <Text style={styles.webImageNoticeText}>
                  📱 La sélection d'images fonctionne mieux sur mobile.
                </Text>
                <Text style={styles.webImageNoticeText}>
                  Sur web, vous pouvez continuer sans images (une image par défaut sera utilisée).
                </Text>
              </View>
            )}

            <View style={styles.imageGrid}>
              {selectedImages.map((uri, index) => (
                <View key={index} style={styles.imageContainer}>
                  <Image source={{ uri }} style={styles.imagePreview} />
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => removeImage(index)}
                  >
                    <Text style={styles.removeButtonText}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            <View style={styles.imageButtons}>
              <Button
                title="📷 Prendre une photo"
                variant="outline"
                onPress={takePhoto}
                style={styles.imageButton}
              />
              <Button
                title="🖼️ Galerie"
                variant="outline"
                onPress={pickImages}
                style={styles.imageButton}
              />
            </View>

            <View style={styles.navigationButtons}>
              <Button
                title="Retour"
                variant="outline"
                onPress={() => setStep(1)}
                style={styles.navButton}
              />
              <Button
                title="Suivant"
                onPress={handleNext}
                style={styles.navButton}
              />
            </View>
          </View>
        )}

        {/* Step 3: Payment */}
        {step === 3 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Choisissez votre forfait</Text>

            <TouchableOpacity
              style={[styles.planCard, listingType === 'basic' && styles.planCardSelected]}
              onPress={() => setListingType('basic')}
            >
              <Text style={styles.planName}>Basic</Text>
              <Text style={styles.planPrice}>5,00 €</Text>
              <Text style={styles.planFeature}>• Annonce visible 7 jours</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.planCard, listingType === 'standard' && styles.planCardSelected]}
              onPress={() => setListingType('standard')}
            >
              <Text style={styles.planName}>Standard</Text>
              <Text style={styles.planPrice}>10,00 €</Text>
              <Text style={styles.planFeature}>• Annonce visible 30 jours</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.planCard, listingType === 'premium' && styles.planCardSelected]}
              onPress={() => setListingType('premium')}
            >
              <Text style={styles.planName}>Premium ⭐</Text>
              <Text style={styles.planPrice}>20,00 €</Text>
              <Text style={styles.planFeature}>• Annonce vedette 30 jours</Text>
              <Text style={styles.planFeature}>• Mise en avant</Text>
            </TouchableOpacity>

            <Text style={styles.label}>Informations de paiement</Text>
            <View style={styles.webPaymentNotice}>
              <Text style={styles.webPaymentText}>
                💳 Le paiement Stripe n'est disponible que sur l'application mobile.
              </Text>
              <Text style={styles.webPaymentText}>
                En mode web, vous pouvez créer une annonce gratuitement pour tester.
              </Text>
            </View>

            <View style={styles.navigationButtons}>
              <Button
                title="Retour"
                variant="outline"
                onPress={() => setStep(2)}
                style={styles.navButton}
              />
              <Button
                title={isEditMode ? 'Enregistrer' : 'Publier (D\u00e9mo)'}
                onPress={handlePaymentAndPublish}
                loading={loading}
                style={styles.navButton}
              />
            </View>
          </View>
        )}
      </ScrollView>
  );

  return content;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  progressStep: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E5E5EA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressStepActive: {
    backgroundColor: '#007AFF',
  },
  progressNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  progressLine: {
    width: 60,
    height: 2,
    backgroundColor: '#E5E5EA',
  },
  progressLineActive: {
    backgroundColor: '#007AFF',
  },
  stepContainer: {
    padding: 20,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 24,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  chipSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  chipText: {
    fontSize: 14,
    color: '#000000',
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
  mapPickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  mapPickerIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  mapPickerContent: {
    flex: 1,
  },
  mapPickerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 4,
  },
  mapPickerCoords: {
    fontSize: 13,
    color: '#8E8E93',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  mapPickerHint: {
    fontSize: 13,
    color: '#8E8E93',
  },
  mapPickerArrow: {
    fontSize: 24,
    color: '#C7C7CC',
    marginLeft: 8,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  imageContainer: {
    position: 'relative',
    width: 100,
    height: 100,
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  imageButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  imageButton: {
    flex: 1,
  },
  planCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#E5E5EA',
  },
  planCardSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#E5F1FF',
  },
  planName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  planPrice: {
    fontSize: 28,
    fontWeight: '700',
    color: '#34C759',
    marginBottom: 12,
  },
  planFeature: {
    fontSize: 14,
    color: '#3C3C43',
    marginBottom: 4,
  },
  cardFieldContainer: {
    height: 50,
    marginBottom: 24,
  },
  cardField: {
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
  },
  webPaymentNotice: {
    backgroundColor: '#E3F2FD',
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  webPaymentText: {
    fontSize: 14,
    color: '#1976D2',
    marginBottom: 8,
    lineHeight: 20,
  },
  webImageNotice: {
    backgroundColor: '#FFF3E0',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FF9800',
  },
  webImageNoticeText: {
    fontSize: 14,
    color: '#E65100',
    marginBottom: 8,
    lineHeight: 20,
  },
  navigationButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
    marginBottom: 40,
  },
  navButton: {
    flex: 1,
  },
});

export default AddPropertyScreen;
