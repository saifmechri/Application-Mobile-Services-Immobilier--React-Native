import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common';
import { getAllPendingReports } from '../../services/firebase/reportService';
import { colors, spacing, typography, shadows, borderRadius } from '../../styles/theme';

const ProfileScreen: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigation = useNavigation();
  const [pendingReportsCount, setPendingReportsCount] = useState(0);

  useEffect(() => {
    if (user?.isAdmin) {
      loadPendingReportsCount();
      
      // Refresh count every 30 seconds
      const interval = setInterval(loadPendingReportsCount, 30000);
      return () => clearInterval(interval);
    }
  }, [user?.isAdmin]);

  const loadPendingReportsCount = async () => {
    try {
      const reports = await getAllPendingReports();
      // Group by property to get unique property count
      const uniqueProperties = new Set(reports.map(r => r.propertyId));
      setPendingReportsCount(uniqueProperties.size);
    } catch (error) {
      console.error('Error loading pending reports:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const navigateToFavorites = () => {
    navigation.navigate('Favorites' as never);
  };

  const navigateToMyListings = () => {
    navigation.navigate('MyListings' as never);
  };

  const navigateToEditProfile = () => {
    navigation.navigate('EditProfile' as never);
  };

  const navigateToReportsManagement = () => {
    navigation.navigate('ReportsManagement' as never);
  };

  const navigateToPropertyApprovals = () => {
    navigation.navigate('PropertyApprovals' as never);
  };

  const navigateToNotifications = () => {
    navigation.navigate('Notifications' as never);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profil</Text>
      </View>

      <View style={styles.content}>
        {user?.avatar ? (
          <Image source={{ uri: user.avatar }} style={styles.avatar} />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0).toUpperCase() || '?'}
            </Text>
          </View>
        )}

        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>

        <View style={styles.section}>
          <TouchableOpacity style={styles.menuItem} onPress={navigateToEditProfile}>
            <Text style={styles.menuText}>Modifier le profil</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>

          
          <TouchableOpacity style={styles.menuItem} onPress={navigateToFavorites}>
            <Text style={styles.menuText}>Mes favoris</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={navigateToMyListings}>
            <Text style={styles.menuText}>Mes annonces</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>

          {user?.isAdmin && (
            <>
              <TouchableOpacity 
                style={[styles.menuItem, styles.adminMenuItem]} 
                onPress={navigateToPropertyApprovals}
              >
                <Text style={styles.adminMenuText}>✓ Validation des annonces</Text>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.menuItem, styles.adminMenuItem]} 
                onPress={navigateToReportsManagement}
              >
                <View style={styles.adminMenuContent}>
                  <Text style={styles.adminMenuText}>⚠️ Gestion des signalements</Text>
                  {pendingReportsCount > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{pendingReportsCount}</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <Button
          title="Se déconnecter"
          variant="outline"
          onPress={handleSignOut}
          style={styles.signOutButton}
        />
      </View>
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
    paddingTop: 50,
    paddingBottom: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...shadows.sm,
  },
  title: {
    ...typography.h2,
    color: colors.text,
  },
  content: {
    alignItems: 'center',
    padding: spacing.lg,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: borderRadius.round,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: spacing.lg,
    ...shadows.md,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: '700',
    color: colors.background,
  },
  name: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  email: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  section: {
    width: '100%',
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.xl,
    overflow: 'hidden',
    ...shadows.md,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderLight,
  },
  adminMenuItem: {
    backgroundColor: '#FFF8F0',
  },
  adminMenuContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  menuText: {
    ...typography.body,
    color: colors.text,
  },
  adminMenuText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  badge: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    minWidth: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: colors.badgeText,
    ...typography.caption,
    fontWeight: '700',
  },
  menuArrow: {
    fontSize: 24,
    color: colors.textLight,
  },
  signOutButton: {
    width: '100%',
  },
});

export default ProfileScreen;
