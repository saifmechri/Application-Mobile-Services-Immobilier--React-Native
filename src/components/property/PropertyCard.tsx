import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Property, PropertyType } from '../../types';
import { colors, spacing, typography, shadows, borderRadius } from '../../styles/theme';

interface PropertyCardProps {
  property: Property;
  onPress: () => void;
  onFavoritePress?: () => void;
  isFavorite?: boolean;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onPress,
  onFavoritePress,
  isFavorite = false,
}) => {
  const formatPrice = (price: number, priceUnit?: 'month' | 'year') => {
    const formattedPrice = new Intl.NumberFormat('fr-TN', {
      style: 'currency',
      currency: 'TND',
    }).format(price);
    
    // Add price unit if it's a rental
    if (priceUnit === 'month') {
      return `${formattedPrice}/mois`;
    } else if (priceUnit === 'year') {
      return `${formattedPrice}/an`;
    }
    
    return formattedPrice;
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

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: property.images[0] || 'https://via.placeholder.com/400x250' }}
          style={styles.image}
          resizeMode="cover"
        />
        {property.featured && (
          <View style={styles.featuredBadge}>
            <Text style={styles.featuredText}>Vedette</Text>
          </View>
        )}
        {onFavoritePress && (
          <TouchableOpacity style={styles.favoriteButton} onPress={onFavoritePress}>
            <Text style={styles.favoriteIcon}>{isFavorite ? '❤️' : '🤍'}</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {property.title}
        </Text>

        <View style={styles.infoRow}>
          <Text style={styles.type}>{getPropertyTypeLabel(property.type)}</Text>
          <Text style={styles.surface}>{property.surface} m²</Text>
        </View>

        {property.bedrooms !== undefined && (
          <View style={styles.detailsRow}>
            <Text style={styles.detail}>🛏️ {property.bedrooms} chambres</Text>
            {property.bathrooms !== undefined && (
              <Text style={styles.detail}>🚿 {property.bathrooms} bains</Text>
            )}
          </View>
        )}

        <View style={styles.locationRow}>
          <Text style={styles.location} numberOfLines={1}>
            📍 {property.location.city}, {property.location.region}
          </Text>
        </View>

        <Text style={styles.price}>{formatPrice(property.price, property.priceUnit)}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
    ...shadows.md,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 220,
    backgroundColor: colors.surface,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  featuredBadge: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    backgroundColor: colors.warning,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    ...shadows.sm,
  },
  featuredText: {
    color: colors.background,
    ...typography.caption,
    fontWeight: '700',
  },
  favoriteButton: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    width: 40,
    height: 40,
    borderRadius: borderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  favoriteIcon: {
    fontSize: 22,
  },
  content: {
    padding: spacing.md,
  },
  title: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  type: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
  },
  surface: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  detailsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  detail: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  locationRow: {
    marginBottom: spacing.md,
  },
  location: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  price: {
    ...typography.h4,
    color: colors.primary,
    fontWeight: '700',
  },
});
