import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../../context/AuthContext';
import { Property } from '../../types';
import { getProperties } from '../../services/firebase/propertyService';
import { getUserFavorites, addToFavorites, removeFromFavorites } from '../../services/firebase/favoritesService';
import { getUnreadNotificationCount } from '../../services/firebase/notificationService';
import { useNotificationListener } from '../../services/hooks/useNotificationListener';
import { PropertyCard } from '../../components/property';
import { Loading } from '../../components/common';
import { HomeStackParamList } from '../../navigation/RootNavigator';
import { colors, spacing, typography, shadows, borderRadius } from '../../styles/theme';

type HomeScreenNavigationProp = NativeStackNavigationProp<HomeStackParamList, 'HomeList'>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [togglingFavorite, setTogglingFavorite] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  // Listen for new notifications and play sound
  useNotificationListener(user?.id);

  useEffect(() => {
    loadData();
    if (user) {
      loadUnreadCount();
      // Refresh unread count every 30 seconds
      const interval = setInterval(loadUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const loadData = async () => {
    try {
      const [propertiesData, favoritesData] = await Promise.all([
        getProperties(),
        user ? getUserFavorites(user.id) : Promise.resolve([]),
      ]);
      setProperties(propertiesData);
      setFavorites(favoritesData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadUnreadCount = async () => {
    if (!user) return;
    try {
      const count = await getUnreadNotificationCount(user.id);
      setUnreadCount(count);
    } catch (error) {
      console.error('Error loading unread count:', error);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handlePropertyPress = (propertyId: string) => {
    navigation.navigate('PropertyDetail', { propertyId });
  };

  const handleFavoritePress = async (propertyId: string) => {
    if (!user) {
      alert('Vous devez être connecté pour ajouter des favoris');
      return;
    }

    if (togglingFavorite === propertyId) return; // Prevent double-click

    const isFavorited = favorites.includes(propertyId);
    setTogglingFavorite(propertyId);

    // Update UI immediately (optimistic update)
    if (isFavorited) {
      setFavorites(favorites.filter(id => id !== propertyId));
    } else {
      setFavorites([...favorites, propertyId]);
    }

    try {
      if (isFavorited) {
        await removeFromFavorites(user.id, propertyId);
      } else {
        await addToFavorites(user.id, propertyId);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      // Revert on error
      if (isFavorited) {
        setFavorites([...favorites, propertyId]);
      } else {
        setFavorites(favorites.filter(id => id !== propertyId));
      }
      alert('Erreur lors de la mise à jour des favoris');
    } finally {
      setTogglingFavorite(null);
    }
  };

  if (loading) {
    return <Loading message="Chargement des biens..." />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>ImmoOne</Text>
          <Text style={styles.subtitle}>{properties.length} annonces disponibles</Text>
        </View>
        
        <View style={styles.headerButtons}>
          {Platform.OS !== 'web' && (
            <TouchableOpacity 
              style={styles.iconButton}
              onPress={() => (navigation as any).navigate('Search', {
                screen: 'MapView'
              })}
            >
              <Ionicons name="map-outline" size={24} color="#000" />
            </TouchableOpacity>
          )}
          
          {user && (
            <TouchableOpacity 
              style={styles.notificationButton}
              onPress={() => (navigation as any).navigate('Profile', {
                screen: 'Notifications'
              })}
            >
              <Ionicons name="notifications-outline" size={24} color="#000" />
              {unreadCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={properties}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onPress={() => handlePropertyPress(item.id)}
            onFavoritePress={() => handleFavoritePress(item.id)}
            isFavorite={favorites.includes(item.id)}
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aucun bien disponible</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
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
  headerLeft: {
    flex: 1,
  },
  title: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.round,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.round,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    ...shadows.sm,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.round,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: colors.background,
  },
  badgeText: {
    color: colors.badgeText,
    ...typography.caption,
    fontWeight: '700',
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xxl * 2,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
  },
});

export default HomeScreen;
