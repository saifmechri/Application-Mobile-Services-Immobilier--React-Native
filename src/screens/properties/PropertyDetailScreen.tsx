import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { Property, PropertyType } from '../../types';
import { getPropertyById } from '../../services/firebase/propertyService';
import { createConversation } from '../../services/firebase/messageService';
import { toggleFavorite, isFavorite } from '../../services/firebase/favoritesService';
import { Button, Loading } from '../../components/common';
import ReportModal from '../../components/property/ReportModal';
import { HomeStackParamList } from '../../navigation/RootNavigator';
import { colors, spacing, typography, shadows, borderRadius } from '../../styles/theme';

type PropertyDetailScreenNavigationProp = NativeStackNavigationProp<
  HomeStackParamList,
  'PropertyDetail'
>;
type PropertyDetailScreenRouteProp = RouteProp<HomeStackParamList, 'PropertyDetail'>;

interface Props {
  navigation: PropertyDetailScreenNavigationProp;
  route: PropertyDetailScreenRouteProp;
}

const { width } = Dimensions.get('window');

const PropertyDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { propertyId } = route.params;
  const { user } = useAuth();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showReportModal, setShowReportModal] = useState(false);

  useEffect(() => {
    loadProperty();
  }, [propertyId]);

  const loadProperty = async () => {
    try {
      const data = await getPropertyById(propertyId);
      setProperty(data);
    } catch (error) {
      console.error('Error loading property:', error);
      Alert.alert('Erreur', 'Impossible de charger les détails du bien');
    } finally {
      setLoading(false);
    }
  };

  const handleContactOwner = async () => {
    if (!user || !property) return;

    try {
      const conversationId = await createConversation(
        [user.id, property.userId],
        property.id
      );
      navigation.navigate('Chat', {
        conversationId,
        recipientId: property.userId,
        propertyId: property.id,
      });
    } catch (error) {
      console.error('Error creating conversation:', error);
      Alert.alert('Erreur', 'Impossible de démarrer une conversation');
    }
  };

  const handleCall = () => {
    // Implement phone call functionality
    Alert.alert('Appeler', 'Fonctionnalité à implémenter');
  };

  const handleOpenMap = () => {
    if (!property) return;
    
    // Build full address for search
    const fullAddress = `${property.location.address}, ${property.location.city}, ${property.location.region}, ${property.location.country}`;
    const encodedAddress = encodeURIComponent(fullAddress);
    
    const url = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
    Linking.openURL(url);
  };

  const formatPrice = (price: number, priceUnit?: 'month' | 'year') => {
    const formatted = new Intl.NumberFormat('fr-TN', {
      style: 'currency',
      currency: 'TND',
    }).format(price);
    
    // Add price unit if it's a rental
    if (priceUnit === 'month') {
      return `${formatted}/mois`;
    } else if (priceUnit === 'year') {
      return `${formatted}/an`;
    }
    
    return formatted;
  };

  const getPropertyTypeLabel = (type: PropertyType) => {
    const labels: Record<PropertyType, string> = {
      [PropertyType.APARTMENT]: 'Appartement',
      [PropertyType.HOUSE]: 'Maison',
      [PropertyType.VILLA]: 'Villa',
      [PropertyType.LAND]: 'Terrain',
      [PropertyType.OFFICE]: 'Bureau',
      [PropertyType.SHOP]: 'Commerce',
    };
    return labels[type];
  };

  if (loading) {
    return <Loading message="Chargement..." />;
  }

  if (!property) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Bien introuvable</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Image Gallery */}
      <View style={styles.imageContainer}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / width);
            setCurrentImageIndex(index);
          }}
        >
          {property.images.map((image, index) => (
            <Image
              key={index}
              source={{ uri: image }}
              style={styles.image}
              resizeMode="cover"
            />
          ))}
        </ScrollView>
        <View style={styles.imageIndicator}>
          <Text style={styles.imageIndicatorText}>
            {currentImageIndex + 1} / {property.images.length}
          </Text>
        </View>
        {property.featured && (
          <View style={styles.featuredBadge}>
            <Text style={styles.featuredText}>⭐ Vedette</Text>
          </View>
        )}
        {user && property.userId !== user.id && (
          <TouchableOpacity 
            style={styles.reportButtonTop}
            onPress={() => setShowReportModal(true)}
          >
            <Text style={styles.reportButtonTopText}>🚩</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Property Info */}
      <View style={styles.content}>
        <View style={styles.priceSection}>
          <Text style={styles.price}>{formatPrice(property.price, property.priceUnit)}</Text>
          <Text style={styles.type}>{getPropertyTypeLabel(property.type)}</Text>
        </View>

        <Text style={styles.title}>{property.title}</Text>

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Surface</Text>
            <Text style={styles.detailValue}>{property.surface} m²</Text>
          </View>
          {property.bedrooms !== undefined && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Chambres</Text>
              <Text style={styles.detailValue}>{property.bedrooms}</Text>
            </View>
          )}
          {property.bathrooms !== undefined && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Bains</Text>
              <Text style={styles.detailValue}>{property.bathrooms}</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{property.description}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Localisation</Text>
          <Text style={styles.location}>
            📍 {property.location.address}, {property.location.city}
          </Text>
          <Text style={styles.location}>
            {property.location.region}, {property.location.country}
          </Text>
        </View>

        {/* Show contact buttons only if user is not the owner */}
        {user && property.userId !== user.id && (
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.mapButtonNew}
              onPress={handleOpenMap}
            >
              <Ionicons name="map-outline" size={24} color={colors.primary} />
            </TouchableOpacity>
            <Button
              title="Contacter le propriétaire"
              onPress={handleContactOwner}
              style={styles.contactButton}
            />
          </View>
        )}
      </View>

      {/* Report Modal */}
      {user && property.userId !== user.id && (
        <ReportModal
          visible={showReportModal}
          propertyId={property.id}
          userId={user.id}
          userName={user.name}
          onClose={() => setShowReportModal(false)}
          onSuccess={() => {
            setShowReportModal(false);
            Alert.alert('Succès', 'Votre signalement a été envoyé. Merci de votre contribution.');
          }}
        />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  imageContainer: {
    position: 'relative',
    width,
    height: 320,
  },
  image: {
    width,
    height: 320,
  },
  imageIndicator: {
    position: 'absolute',
    bottom: spacing.md,
    right: spacing.md,
    backgroundColor: colors.overlay,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.round,
  },
  imageIndicatorText: {
    color: colors.background,
    ...typography.caption,
    fontWeight: '600',
  },
  featuredBadge: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    backgroundColor: colors.warning,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    ...shadows.md,
  },
  featuredText: {
    color: colors.background,
    ...typography.bodySmall,
    fontWeight: '700',
  },
  reportButtonTop: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 48,
    height: 48,
    backgroundColor: colors.background,
    borderRadius: borderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
  },
  reportButtonTopText: {
    fontSize: 22,
  },
  content: {
    padding: spacing.lg,
  },
  priceSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  price: {
    ...typography.h2,
    color: colors.primary,
    fontWeight: '700',
  },
  type: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.primary,
    backgroundColor: '#FFF0F5',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  title: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.lg,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  detailValue: {
    ...typography.h4,
    color: colors.text,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: '#3C3C43',
    lineHeight: 22,
  },
  location: {
    fontSize: 15,
    color: '#3C3C43',
    marginBottom: 8,
  },
  mapButton: {
    marginTop: spacing.md,
    height: 52,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
    ...shadows.sm,
  },
  mapButtonText: {
    ...typography.button,
    color: colors.primary,
  },
  mapButtonNew: {
    height: 54,
    backgroundColor: colors.background,
    borderRadius: borderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  mapButtonNewText: {
    ...typography.button,
    color: colors.primary,
    fontWeight: '600',
  },
  actionButtons: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl * 2,
  },
  contactButton: {
    // Primary button style from Button component
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  errorText: {
    fontSize: 16,
    color: '#8E8E93',
  },
});

export default PropertyDetailScreen;
