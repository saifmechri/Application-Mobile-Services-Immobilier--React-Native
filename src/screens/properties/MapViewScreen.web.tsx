import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native';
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
    } catch (error) {
      console.error('Error loading properties:', error);
    } finally {
      setLoading(false);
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

  const handlePropertyClick = (property: Property) => {
    navigation.navigate('PropertyDetail', { propertyId: property.id });
  };

  // Calculate center for iframe
  const centerLat = properties.length > 0
    ? properties.reduce((sum, p) => sum + p.location.latitude, 0) / properties.length
    : 48.8566;
  const centerLng = properties.length > 0
    ? properties.reduce((sum, p) => sum + p.location.longitude, 0) / properties.length
    : 2.3522;

  // Build Google Maps embed URL with markers
  const buildMapUrl = () => {
    const markers = properties.map(p => 
      `markers=color:blue%7Clabel:€%7C${p.location.latitude},${p.location.longitude}`
    ).join('&');
    
    return `https://www.google.com/maps/embed/v1/view?key=YOUR_GOOGLE_MAPS_API_KEY&center=${centerLat},${centerLng}&zoom=12&${markers}`;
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
      ) : (
        <View style={styles.content}>
          {/* Info message for web */}
          <View style={styles.webNotice}>
            <Text style={styles.webNoticeText}>
              📍 Vue carte interactive disponible sur mobile
            </Text>
            <Text style={styles.webNoticeSubtext}>
              {properties.length} {properties.length > 1 ? 'biens disponibles' : 'bien disponible'}
            </Text>
          </View>

          {/* Property Grid for web */}
          <View style={styles.gridContainer}>
            {properties.map((property) => (
              <TouchableOpacity
                key={property.id}
                style={styles.propertyCard}
                onPress={() => handlePropertyClick(property)}
              >
                <Image
                  source={{ uri: property.images[0] || 'https://via.placeholder.com/300x200' }}
                  style={styles.propertyImage}
                />
                <View style={styles.propertyInfo}>
                  <Text style={styles.propertyTitle} numberOfLines={2}>
                    {property.title}
                  </Text>
                  <Text style={styles.propertyLocation}>
                    📍 {property.location.city}
                  </Text>
                  <Text style={styles.propertyPrice}>
                    {formatPrice(property.price, property.priceUnit)}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {properties.length === 0 && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                Aucun bien avec coordonnées GPS disponible
              </Text>
              <Text style={styles.emptySubtext}>
                Les biens doivent avoir des coordonnées valides pour apparaître sur la carte
              </Text>
            </View>
          )}
        </View>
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
    paddingTop: 20,
    paddingBottom: 15,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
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
  content: {
    flex: 1,
  },
  webNotice: {
    backgroundColor: '#007AFF',
    padding: 20,
    alignItems: 'center',
  },
  webNoticeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  webNoticeSubtext: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 16,
  },
  propertyCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  propertyImage: {
    width: '100%',
    height: 150,
  },
  propertyInfo: {
    padding: 12,
  },
  propertyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 6,
  },
  propertyLocation: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 6,
  },
  propertyPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#34C759',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
  },
});

export default MapViewScreen;
