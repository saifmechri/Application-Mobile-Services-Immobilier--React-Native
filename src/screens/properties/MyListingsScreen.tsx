import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  Alert,
  Platform,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { ProfileStackParamList } from '../../navigation/RootNavigator';
import { useAuth } from '../../context/AuthContext';
import { Property } from '../../types';
import { getProperties, deleteProperty } from '../../services/firebase/propertyService';
import { Loading } from '../../components/common';
import { colors, spacing, shadows } from '../../styles/theme';

type NavigationProp = NativeStackNavigationProp<ProfileStackParamList>;

const MyListingsScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation<NavigationProp>();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadMyListings();
  }, [user]);

  const loadMyListings = async () => {
    if (!user) {
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      // Get all properties and filter by user
      const allProperties = await getProperties();
      const myProperties = allProperties.filter(p => p.userId === user.id);
      setProperties(myProperties);
    } catch (error) {
      console.error('Error loading my listings:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadMyListings();
  };

  const handlePropertyPress = (propertyId: string) => {
    // Navigate to PropertyDetail in Home stack
    // ProfileStack -> TabNavigator -> HomeStack -> PropertyDetail
    const tabNavigator = navigation.getParent();
    if (tabNavigator) {
      (tabNavigator as any).navigate('Home', {
        screen: 'PropertyDetail',
        params: { propertyId },
      });
    }
  };

  const handleEditProperty = (property: Property) => {
    // Navigate to AddProperty in Add stack
    // ProfileStack -> TabNavigator -> AddStack -> AddProperty
    const tabNavigator = navigation.getParent();
    if (tabNavigator) {
      (tabNavigator as any).navigate('Add', {
        screen: 'AddProperty',
        params: { propertyId: property.id },
      });
    }
  };

  const handleDeleteProperty = async (propertyId: string, propertyTitle: string) => {
    if (!user) return;

    const confirmDelete = Platform.OS === 'web' 
      ? window.confirm(`Êtes-vous sûr de vouloir supprimer "${propertyTitle}" ?\n\nCette action est irréversible.`)
      : await new Promise((resolve) => {
          Alert.alert(
            'Supprimer l\'annonce',
            `Êtes-vous sûr de vouloir supprimer "${propertyTitle}" ?`,
            [
              { text: 'Annuler', style: 'cancel', onPress: () => resolve(false) },
              { text: 'Supprimer', style: 'destructive', onPress: () => resolve(true) },
            ]
          );
        });

    if (!confirmDelete) return;

    try {
      // Update UI immediately
      setProperties(properties.filter(p => p.id !== propertyId));

      // Delete from Firestore
      await deleteProperty(propertyId);

      if (Platform.OS === 'web') {
        alert('✅ Annonce supprimée avec succès');
      } else {
        Alert.alert('Succès', 'Annonce supprimée avec succès');
      }
    } catch (error) {
      console.error('Error deleting property:', error);
      // Reload on error
      await loadMyListings();
      
      if (Platform.OS === 'web') {
        alert('❌ Erreur lors de la suppression');
      } else {
        Alert.alert('Erreur', 'Une erreur est survenue lors de la suppression');
      }
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-TN', {
      style: 'currency',
      currency: 'TND',
    }).format(price);
  };

  const renderPropertyCard = useCallback(({ item }: { item: Property }) => (
    <View style={styles.card}>
      <TouchableOpacity 
        style={styles.cardContent} 
        onPress={() => handlePropertyPress(item.id)}
        activeOpacity={0.8}
      >
        <Image
          source={{ uri: item.images[0] || 'https://via.placeholder.com/150' }}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.location} numberOfLines={1}>
            📍 {item.location.city}, {item.location.region}
          </Text>
          <Text style={styles.price}>{formatPrice(item.price)}</Text>
          <Text style={styles.surface}>{item.surface} m²</Text>
        </View>
      </TouchableOpacity>
      
      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.editButton]}
          onPress={() => handleEditProperty(item)}
        >
          <Text style={styles.actionIcon}>✏️</Text>
          <Text style={styles.actionText}>Modifier</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteProperty(item.id, item.title)}
        >
          <Text style={styles.actionIcon}>🗑️</Text>
          <Text style={styles.actionText}>Supprimer</Text>
        </TouchableOpacity>
      </View>
    </View>
  ), []);

  if (loading) {
    return <Loading message="Chargement de vos annonces..." />;
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Connectez-vous pour voir vos annonces</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mes Annonces</Text>
        <Text style={styles.subtitle}>{properties.length} annonce(s) publiée(s)</Text>
      </View>

      <FlatList
        data={properties}
        keyExtractor={(item) => item.id}
        renderItem={renderPropertyCard}
        contentContainerStyle={styles.listContent}
        removeClippedSubviews={true}
        maxToRenderPerBatch={5}
        updateCellsBatchingPeriod={50}
        windowSize={10}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🏠</Text>
            <Text style={styles.emptyText}>Aucune annonce publiée</Text>
            <Text style={styles.emptySubtext}>
              Créez votre première annonce en cliquant sur le bouton +
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: 60,
    paddingBottom: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...shadows.sm,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#8E8E93',
  },
  listContent: {
    padding: 16,
    flexGrow: 1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  cardContent: {
    flexDirection: 'row',
    padding: 12,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#F2F2F7',
  },
  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  location: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 4,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: '#34C759',
    marginTop: 4,
  },
  surface: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 8,
  },
  editButton: {
    borderRightWidth: 1,
    borderRightColor: '#E5E5EA',
  },
  deleteButton: {
    // No additional styling needed
  },
  actionIcon: {
    fontSize: 18,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#007AFF',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});

export default MyListingsScreen;
