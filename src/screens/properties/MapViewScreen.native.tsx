import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Platform,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Circle } from 'react-native-maps';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Property } from '../../types';
import { getProperties } from '../../services/firebase/propertyService';
import { SearchStackParamList } from '../../navigation/RootNavigator';

type MapViewScreenNavigationProp = NativeStackNavigationProp<SearchStackParamList, 'MapView'>;

interface Props {
  navigation: MapViewScreenNavigationProp;
}

const MapViewScreen: React.FC<Props> = ({ navigation }) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [region, setRegion] = useState({
    latitude: 36.8065, // Tunis par défaut
    longitude: 10.1815,
    latitudeDelta: 0.5,
    longitudeDelta: 0.5,
  });

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      setLoading(true);
      const results = await getProperties({});
      
      // Filter properties with valid coordinates
      const validProperties = results.filter(
        p => p.location.latitude !== 0 && p.location.longitude !== 0
      );
      
      setProperties(validProperties);

      // Center map on properties if available
      if (validProperties.length > 0) {
        const avgLat = validProperties.reduce((sum, p) => sum + p.location.latitude, 0) / validProperties.length;
        const avgLng = validProperties.reduce((sum, p) => sum + p.location.longitude, 0) / validProperties.length;
        
        setRegion({
          latitude: avgLat,
          longitude: avgLng,
          latitudeDelta: 0.5,
          longitudeDelta: 0.5,
        });
      }
    } catch (error) {
      console.error('Error loading properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkerPress = (property: Property) => {
    setSelectedProperty(property);
  };

  const handlePropertyCardPress = () => {
    if (selectedProperty) {
      navigation.navigate('PropertyDetail', { propertyId: selectedProperty.id });
    }
  };

  const formatPrice = (price: number, priceUnit?: 'month' | 'year') => {
    const formattedPrice = new Intl.NumberFormat('fr-TN', {
      style: 'currency',
      currency: 'TND',
      maximumFractionDigits: 0,
    }).format(price);
    
    if (priceUnit === 'month') {
      return `${formattedPrice}/mois`;
    } else if (priceUnit === 'year') {
      return `${formattedPrice}/an`;
    }
    
    return formattedPrice;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Carte des biens</Text>
        <View style={styles.placeholder} />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Chargement de la carte...</Text>
        </View>
      ) : properties.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyBanner}>
            <Text style={styles.emptyBannerIcon}>📍</Text>
            <Text style={styles.emptyBannerTitle}>Vue carte interactive disponible sur mobile</Text>
            <Text style={styles.emptyBannerSubtitle}>{properties.length} bien disponible</Text>
          </View>
          <View style={styles.emptyContent}>
            <Text style={styles.emptyTitle}>Aucun bien avec coordonnées GPS disponible</Text>
            <Text style={styles.emptyMessage}>
              Les biens doivent avoir des coordonnées valides pour apparaître sur la carte
            </Text>
          </View>
        </View>
      ) : (
        <>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            initialRegion={region}
            showsUserLocation
            showsMyLocationButton
          >
            {/* Search radius circle (optional) */}
            <Circle
              center={{
                latitude: region.latitude,
                longitude: region.longitude,
              }}
              radius={10000} // 10km
              fillColor="rgba(0, 122, 255, 0.1)"
              strokeColor="rgba(0, 122, 255, 0.3)"
              strokeWidth={2}
            />

            {properties.map((property) => (
              <Marker
                key={property.id}
                coordinate={{
                  latitude: property.location.latitude,
                  longitude: property.location.longitude,
                }}
                onPress={() => handleMarkerPress(property)}
                pinColor={property.featured ? '#FF9500' : '#007AFF'}
              >
                {/* Custom marker with price */}
                <View style={[
                  styles.markerContainer,
                  selectedProperty?.id === property.id && styles.markerSelected
                ]}>
                  <Text style={styles.markerPrice}>
                    {formatPrice(property.price, property.priceUnit)}
                  </Text>
                </View>
              </Marker>
            ))}
          </MapView>

          {/* Property card at bottom */}
          {selectedProperty && (
            <TouchableOpacity
              style={styles.propertyCard}
              onPress={handlePropertyCardPress}
              activeOpacity={0.9}
            >
              <Image
                source={{ uri: selectedProperty.images[0] || 'https://via.placeholder.com/150' }}
                style={styles.propertyImage}
              />
              <View style={styles.propertyInfo}>
                <Text style={styles.propertyTitle} numberOfLines={2}>
                  {selectedProperty.title}
                </Text>
                <Text style={styles.propertyLocation}>
                  📍 {selectedProperty.location.city}
                </Text>
                <Text style={styles.propertyPrice}>
                  {formatPrice(selectedProperty.price, selectedProperty.priceUnit)}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={(e) => {
                  e.stopPropagation();
                  setSelectedProperty(null);
                }}
              >
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}

          {/* Properties count badge */}
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{properties.length} biens</Text>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 15,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 28,
    color: '#007AFF',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
  },
  placeholder: {
    width: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8E8E93',
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 5,
  },
  markerSelected: {
    backgroundColor: '#FF9500',
    transform: [{ scale: 1.1 }],
  },
  markerPrice: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  propertyCard: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    flexDirection: 'row',
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  propertyImage: {
    width: 100,
    height: 100,
    borderRadius: 12,
  },
  propertyInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  propertyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  propertyLocation: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 4,
  },
  propertyPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: '#34C759',
  },
  closeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeIcon: {
    fontSize: 16,
    color: '#8E8E93',
  },
  countBadge: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 100 : 80,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
  },
  countText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: '#E8E8ED',
  },
  emptyBanner: {
    backgroundColor: '#007AFF',
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  emptyBannerIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyBannerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  emptyBannerSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  emptyContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 12,
  },
  emptyMessage: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default MapViewScreen;
