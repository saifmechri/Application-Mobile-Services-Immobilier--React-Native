import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Image,
  TextInput,
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Property, PropertyType, PropertyStatus } from '../../types';
import {
  getPendingProperties,
  approveProperty,
  rejectProperty,
} from '../../services/firebase/propertyService';
import { notifyPropertyOwner } from '../../services/firebase/notificationService';
import { colors, spacing, typography, shadows, borderRadius } from '../../styles/theme';

const PropertyApprovalsScreen: React.FC = () => {
  const navigation = useNavigation();
  const [pendingProperties, setPendingProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const loadPendingProperties = useCallback(async () => {
    try {
      console.log('Loading pending properties...');
      const properties = await getPendingProperties();
      console.log('Pending properties loaded:', properties.length);
      setPendingProperties(properties);
    } catch (error: any) {
      console.error('Error loading pending properties:', error);
      Alert.alert('Erreur', 'Impossible de charger les annonces en attente: ' + (error?.message || 'Erreur inconnue'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPendingProperties();
  }, [loadPendingProperties]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadPendingProperties();
  };

  const handleApprove = async (property: Property) => {
    console.log('handleApprove called for property:', property.id, property.title);
    console.log('Property object:', JSON.stringify(property, null, 2));
    
    try {
      console.log('Starting approval process...');
      console.log('Property ID:', property.id);
      console.log('Property userId:', property.userId);
      
      if (!property.userId) {
        console.error('Property has no userId!');
        Alert.alert('Erreur', 'Cette annonce n\'a pas de propriétaire associé (userId manquant)');
        return;
      }
      
      await approveProperty(property.id);
      console.log('Property approved successfully');
      
      // Notify owner
      console.log('Sending notification to owner...');
      await notifyPropertyOwner(
        property.userId,
        'Annonce approuvée',
        `Votre annonce "${property.title}" a été approuvée et est maintenant visible.`,
        property.id
      );
      console.log('Notification sent successfully');
      
      Alert.alert('Succès', 'L\'annonce a été approuvée');
      console.log('Reloading pending properties...');
      await loadPendingProperties();
      console.log('Properties reloaded');
    } catch (error: any) {
      console.error('Error approving property:', error);
      console.error('Error details:', error.message, error.stack);
      Alert.alert('Erreur', 'Impossible d\'approuver l\'annonce: ' + (error.message || 'Erreur inconnue'));
    }
  };

  const handleReject = (property: Property) => {
    setSelectedProperty(property);
    setRejectionReason('');
    setRejectModalVisible(true);
  };

  const submitRejection = async () => {
    if (!selectedProperty) return;
    
    console.log('submitRejection called for property:', selectedProperty.id);
    console.log('Property userId:', selectedProperty.userId);
    console.log('Rejection reason:', rejectionReason);
    
    if (!rejectionReason.trim()) {
      Alert.alert('Erreur', 'Veuillez indiquer la raison du rejet');
      return;
    }

    if (!selectedProperty.userId) {
      console.error('Property has no userId!');
      Alert.alert('Erreur', 'Cette annonce n\'a pas de propriétaire associé (userId manquant)');
      return;
    }

    try {
      console.log('Rejecting property:', selectedProperty.id);
      await rejectProperty(selectedProperty.id, rejectionReason);
      console.log('Property rejected successfully');
      
      // Notify owner
      console.log('Sending notification to owner...');
      await notifyPropertyOwner(
        selectedProperty.userId,
        'Annonce rejetée',
        `Votre annonce "${selectedProperty.title}" a été rejetée. Raison: ${rejectionReason}`,
        selectedProperty.id
      );
      console.log('Notification sent successfully');
      
      setRejectModalVisible(false);
      Alert.alert('Succès', 'L\'annonce a été rejetée et le propriétaire a été notifié');
      await loadPendingProperties();
    } catch (error: any) {
      console.error('Error rejecting property:', error);
      console.error('Error details:', error.message, error.stack);
      Alert.alert('Erreur', 'Impossible de rejeter l\'annonce: ' + (error.message || 'Erreur inconnue'));
    }
  };

  const handleViewProperty = (propertyId: string) => {
    console.log('Navigating to property:', propertyId);
    (navigation as any).navigate('PropertyDetail', { propertyId });
  };

  const formatPrice = (price: number, priceUnit?: 'month' | 'year'): string => {
    const formatted = price.toLocaleString('fr-FR');
    if (priceUnit === 'month') return `${formatted} €/mois`;
    if (priceUnit === 'year') return `${formatted} €/an`;
    return `${formatted} €`;
  };

  const getTypeLabel = (type: PropertyType): string => {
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

  const getStatusLabel = (status: PropertyStatus): string => {
    const labels: Record<PropertyStatus, string> = {
      [PropertyStatus.FOR_SALE]: 'À vendre',
      [PropertyStatus.FOR_RENT]: 'À louer',
      [PropertyStatus.SOLD]: 'Vendu',
      [PropertyStatus.RENTED]: 'Loué',
    };
    return labels[status];
  };

  const renderProperty = ({ item: property }: { item: Property }) => {
    return (
      <View style={styles.propertyCard}>
        <Image
          source={{ uri: property.images[0] }}
          style={styles.propertyImage}
          resizeMode="cover"
        />
        
        <View style={styles.propertyInfo}>
          <Text style={styles.propertyTitle} numberOfLines={2}>
            {property.title}
          </Text>
          
          <View style={styles.propertyDetails}>
            <Text style={styles.propertyType}>{getTypeLabel(property.type)}</Text>
            <Text style={styles.propertyStatus}>{getStatusLabel(property.status)}</Text>
          </View>
          
          <Text style={styles.propertyPrice}>
            {formatPrice(property.price, property.priceUnit)}
          </Text>
          
          <Text style={styles.propertyLocation}>
            📍 {property.location.city}, {property.location.region}
          </Text>
          
          <Text style={styles.propertyOwner}>
            Par: {property.ownerName || 'Utilisateur'}
          </Text>
          
          <Text style={styles.propertyDate}>
            Publiée le: {new Date(property.createdAt).toLocaleDateString('fr-FR')}
          </Text>
        </View>
        
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.viewButton}
            onPress={() => handleViewProperty(property.id)}
            activeOpacity={0.7}
          >
            <Text style={styles.viewButtonText}>👁️ Voir</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.approveButton}
            onPress={() => {
              console.log('Approve button pressed for property:', property.id);
              handleApprove(property);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.approveButtonText}>✓ Approuver</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.rejectButton}
            onPress={() => handleReject(property)}
            activeOpacity={0.7}
          >
            <Text style={styles.rejectButtonText}>✕ Rejeter</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Chargement des annonces...</Text>
      </View>
    );
  }

  if (pendingProperties.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>✅ Aucune annonce en attente</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Validation des annonces</Text>
        <Text style={styles.headerSubtitle}>
          {pendingProperties.length} annonce(s) en attente
        </Text>
      </View>
      
      <FlatList
        data={pendingProperties}
        renderItem={renderProperty}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.listContent}
      />
      
      {/* Rejection Modal */}
      <Modal
        visible={rejectModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setRejectModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Rejeter l'annonce</Text>
            <Text style={styles.modalSubtitle}>
              {selectedProperty?.title}
            </Text>
            
            <Text style={styles.modalLabel}>Raison du rejet:</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ex: Photos de mauvaise qualité, informations incomplètes..."
              value={rejectionReason}
              onChangeText={setRejectionReason}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setRejectModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Annuler</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.modalSubmitButton}
                onPress={submitRejection}
              >
                <Text style={styles.modalSubmitText}>Rejeter</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  headerTitle: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  listContent: {
    padding: 16,
  },
  propertyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  propertyImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#E5E5EA',
  },
  propertyInfo: {
    padding: 16,
  },
  propertyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  propertyDetails: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  propertyType: {
    fontSize: 14,
    color: '#007AFF',
    backgroundColor: '#E5F1FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  propertyStatus: {
    fontSize: 14,
    color: '#34C759',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  propertyPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#34C759',
    marginBottom: 8,
  },
  propertyLocation: {
    fontSize: 14,
    color: '#3C3C43',
    marginBottom: 4,
  },
  propertyOwner: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 4,
  },
  propertyDate: {
    fontSize: 12,
    color: '#8E8E93',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  viewButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    alignItems: 'center',
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  approveButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#34C759',
    borderRadius: 8,
    alignItems: 'center',
  },
  approveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  rejectButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#FF3B30',
    borderRadius: 8,
    alignItems: 'center',
  },
  rejectButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8E8E93',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#34C759',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    minHeight: 100,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  modalCancelButton: {
    flex: 1,
    height: 52,
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: borderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  modalCancelText: {
    ...typography.button,
    color: colors.text,
  },
  modalSubmitButton: {
    flex: 1,
    height: 52,
    backgroundColor: '#FF3B30',
    borderRadius: borderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  modalSubmitText: {
    ...typography.button,
    color: colors.background,
  },
});

export default PropertyApprovalsScreen;
