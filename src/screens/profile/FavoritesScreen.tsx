import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { Property } from '../../types';
import { getPropertyById } from '../../services/firebase/propertyService';
import { getUserFavorites, removeFromFavorites } from '../../services/firebase/favoritesService';
import { PropertyCard } from '../../components/property';
import { Loading } from '../../components/common';
import { colors, spacing, shadows } from '../../styles/theme';

const FavoritesScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [properties, setProperties] = useState<Property[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadFavorites();
  }, [user]);

  const loadFavorites = async () => {
    if (!user) {
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      const favoriteIds = await getUserFavorites(user.id);
      setFavorites(favoriteIds);

      // Load property details for each favorite
      const propertiesData = await Promise.all(
        favoriteIds.map(id => getPropertyById(id))
      );
      
      // Filter out null values (deleted properties)
      setProperties(propertiesData.filter((p): p is Property => p !== null));
    } catch (error) {
      console.error('Error loading favorites:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadFavorites();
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

  const handleRemoveFavorite = async (propertyId: string) => {
    if (!user) return;

    try {
      // Update UI immediately
      setFavorites(favorites.filter(id => id !== propertyId));
      setProperties(properties.filter(p => p.id !== propertyId));

      // Remove from Firestore
      await removeFromFavorites(user.id, propertyId);
    } catch (error) {
      console.error('Error removing favorite:', error);
      // Revert on error
      await loadFavorites();
      alert('Erreur lors de la suppression du favori');
    }
  };

  if (loading) {
    return <Loading message="Chargement des favoris..." />;
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Connectez-vous pour voir vos favoris</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mes Favoris</Text>
        <Text style={styles.subtitle}>{properties.length} bien(s) favori(s)</Text>
      </View>

      <FlatList
        data={properties}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onPress={() => handlePropertyPress(item.id)}
            onFavoritePress={() => handleRemoveFavorite(item.id)}
            isFavorite={true}
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>💔</Text>
            <Text style={styles.emptyText}>Aucun favori pour le moment</Text>
            <Text style={styles.emptySubtext}>
              Explorez les biens et ajoutez vos coups de cœur !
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
  },
});

export default FavoritesScreen;
