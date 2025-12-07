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
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Report, Property, ReportStatus } from '../../types';
import {
  getAllPendingReports,
  updateReportStatus,
  countPendingReports,
} from '../../services/firebase/reportService';
import { getPropertyById, deleteProperty } from '../../services/firebase/propertyService';
import { notifyPropertyOwnerOfDeletion } from '../../services/firebase/notificationService';
import { getUserById } from '../../services/firebase/userService';
import { colors, spacing, typography, shadows, borderRadius } from '../../styles/theme';

interface ReportGroup {
  propertyId: string;
  propertyTitle: string;
  propertyOwnerName: string;
  propertyOwnerId: string;
  reportCount: number;
  reports: Report[];
  property?: Property;
}

const ReportsManagementScreen: React.FC = () => {
  const navigation = useNavigation();
  const [reportGroups, setReportGroups] = useState<ReportGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadReports = useCallback(async () => {
    try {
      console.log('Loading reports...');
      const reports = await getAllPendingReports();
      console.log('Reports loaded:', reports.length);
      
      // Group reports by property
      const groupsMap = new Map<string, ReportGroup>();
      
      for (const report of reports) {
        if (!groupsMap.has(report.propertyId)) {
          // Fetch property details for each unique property
          try {
            const property = await getPropertyById(report.propertyId);
            
            if (property) {
              // Fetch owner name
              let ownerName = 'Propriétaire inconnu';
              try {
                const owner = await getUserById(property.userId);
                // Use name if it's not an email, otherwise use "Propriétaire"
                if (owner.name && !owner.name.includes('@')) {
                  ownerName = owner.name;
                } else if (owner.email) {
                  ownerName = owner.email.split('@')[0]; // Use part before @
                }
              } catch (userError) {
                console.error('Error fetching owner:', userError);
                // User not found or deleted, use fallback
                ownerName = 'Propriétaire (compte supprimé)';
              }
              
              groupsMap.set(report.propertyId, {
                propertyId: report.propertyId,
                propertyTitle: property.title,
                propertyOwnerName: ownerName,
                propertyOwnerId: property.userId,
                reportCount: 0,
                reports: [],
                property,
              });
            } else {
              // Property might have been deleted, skip this report
              console.log('Property not found for report:', report.propertyId);
            }
          } catch (propError) {
            console.error('Error loading property:', report.propertyId, propError);
          }
        }
        
        const group = groupsMap.get(report.propertyId);
        if (group) {
          group.reports.push(report);
          group.reportCount++;
        }
      }
      
      // Convert map to array and sort by report count (descending)
      const sortedGroups = Array.from(groupsMap.values()).sort(
        (a, b) => b.reportCount - a.reportCount
      );
      
      console.log('Report groups:', sortedGroups.length);
      setReportGroups(sortedGroups);
    } catch (error: any) {
      console.error('Error loading reports:', error);
      Alert.alert('Erreur', 'Impossible de charger les signalements: ' + (error?.message || 'Erreur inconnue'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadReports();
  };

  const handleDismissReport = async (reportId: string) => {
    console.log('handleDismissReport called for:', reportId);
    
    const confirmDismiss = Platform.OS === 'web' 
      ? window.confirm('Êtes-vous sûr de vouloir rejeter ce signalement ?')
      : await new Promise((resolve) => {
          Alert.alert(
            'Rejeter le signalement',
            'Êtes-vous sûr de vouloir rejeter ce signalement ?',
            [
              { text: 'Annuler', style: 'cancel', onPress: () => resolve(false) },
              { text: 'Rejeter', style: 'destructive', onPress: () => resolve(true) },
            ]
          );
        });
    
    if (!confirmDismiss) return;
    
    try {
      console.log('User confirmed dismiss, updating status...');
      await updateReportStatus(reportId, ReportStatus.DISMISSED);
      console.log('Report dismissed successfully');
      
      if (Platform.OS === 'web') {
        alert('Signalement rejeté avec succès');
      } else {
        Alert.alert('Succès', 'Signalement rejeté');
      }
      
      await loadReports();
    } catch (error: any) {
      console.error('Error dismissing report:', error);
      
      if (Platform.OS === 'web') {
        alert('Erreur: ' + (error?.message || 'Impossible de rejeter le signalement'));
      } else {
        Alert.alert('Erreur', 'Impossible de rejeter le signalement: ' + (error?.message || 'Erreur inconnue'));
      }
    }
  };

  const handleDeleteProperty = async (group: ReportGroup) => {
    console.log('handleDeleteProperty called for:', group.propertyId);
    try {
      const count = await countPendingReports(group.propertyId);
      console.log('Pending reports count:', count);
      
      const confirmDelete = Platform.OS === 'web'
        ? window.confirm(`Cette annonce a ${count} signalement(s). Voulez-vous la supprimer ?\n\nUn message sera envoyé au propriétaire.`)
        : await new Promise((resolve) => {
            Alert.alert(
              'Supprimer l\'annonce',
              `Cette annonce a ${count} signalement(s). Voulez-vous la supprimer ?\n\nUn message sera envoyé au propriétaire.`,
              [
                { text: 'Annuler', style: 'cancel', onPress: () => resolve(false) },
                { text: 'Supprimer', style: 'destructive', onPress: () => resolve(true) },
              ]
            );
          });
      
      if (!confirmDelete) return;
      
      try {
        console.log('User confirmed deletion');
        console.log('Deleting property:', group.propertyId);
        
        // Delete the property
        try {
          await deleteProperty(group.propertyId);
          console.log('Property deleted successfully');
        } catch (deleteError: any) {
          console.error('Error in deleteProperty:', deleteError);
          throw new Error('Échec de la suppression de l\'annonce: ' + (deleteError?.message || 'Erreur inconnue'));
        }
        
        // Mark all reports as reviewed
        try {
          for (const report of group.reports) {
            await updateReportStatus(report.id, ReportStatus.REVIEWED);
          }
          console.log('Reports marked as reviewed');
        } catch (reportError) {
          console.error('Error marking reports as reviewed:', reportError);
          // Continue even if this fails
        }
        
        // Send notification to property owner
        try {
          await notifyPropertyOwnerOfDeletion(
            group.propertyOwnerId,
            group.propertyTitle,
            group.propertyId,
            count
          );
          console.log('Owner notified');
        } catch (notifError) {
          console.error('Error notifying owner:', notifError);
          // Continue even if this fails
        }
        
        if (Platform.OS === 'web') {
          alert('L\'annonce a été supprimée et le propriétaire a été notifié');
        } else {
          Alert.alert('Succès', 'L\'annonce a été supprimée et le propriétaire a été notifié');
        }
        
        // Reload reports
        await loadReports();
      } catch (error: any) {
        console.error('Error deleting property:', error);
        
        if (Platform.OS === 'web') {
          alert('Erreur: ' + (error?.message || 'Impossible de supprimer l\'annonce'));
        } else {
          Alert.alert('Erreur', 'Impossible de supprimer l\'annonce: ' + (error?.message || 'Erreur inconnue'));
        }
      }
    } catch (error: any) {
      console.error('Error in handleDeleteProperty:', error);
      Alert.alert('Erreur', 'Impossible de charger les informations: ' + (error?.message || 'Erreur inconnue'));
    }
  };

  const handleViewProperty = (propertyId: string) => {
    console.log('Navigating to property:', propertyId);
    (navigation as any).navigate('PropertyDetail', { propertyId });
  };

  const renderReportItem = (report: Report) => {
    const reasonLabels: Record<string, string> = {
      SPAM: '🚫 Spam',
      INAPPROPRIATE: '⚠️ Contenu inapproprié',
      FRAUD: '💰 Fraude',
      DUPLICATE: '📋 Doublon',
      WRONG_INFO: '❌ Informations incorrectes',
      OTHER: '❓ Autre',
    };

    return (
      <View key={report.id} style={styles.reportItem}>
        <View style={styles.reportHeader}>
          <Text style={styles.reportReason}>
            {reasonLabels[report.reason] || report.reason}
          </Text>
          <Text style={styles.reportDate}>
            {new Date(report.createdAt).toLocaleDateString('fr-FR')}
          </Text>
        </View>
        <Text style={styles.reportDescription}>{report.description}</Text>
        <View style={styles.reportFooter}>
          <Text style={styles.reporterInfo}>
            Par: {report.reporterName}
          </Text>
          <TouchableOpacity
            style={styles.dismissButton}
            onPress={() => {
              console.log('Dismiss button pressed for report:', report.id);
              handleDismissReport(report.id);
            }}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.dismissButtonText}>Rejeter</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderGroup = ({ item: group }: { item: ReportGroup }) => {
    const shouldAutoDelete = group.reportCount >= 5;

    return (
      <View
        style={[
          styles.groupContainer,
          shouldAutoDelete && styles.groupContainerWarning,
        ]}
      >
        <View style={styles.groupHeader}>
          <View style={styles.groupHeaderLeft}>
            <Text style={styles.propertyTitle} numberOfLines={1}>
              {group.propertyTitle}
            </Text>
            <Text style={styles.propertyOwner}>
              Propriétaire: {group.propertyOwnerName}
            </Text>
          </View>
          <View
            style={[
              styles.reportCountBadge,
              shouldAutoDelete && styles.reportCountBadgeWarning,
            ]}
          >
            <Text style={styles.reportCountText}>{group.reportCount}</Text>
          </View>
        </View>

        {shouldAutoDelete && (
          <View style={styles.warningBanner}>
            <Text style={styles.warningText}>
              ⚠️ Seuil de suppression automatique atteint (5+)
            </Text>
          </View>
        )}

        <View style={styles.reportsList}>
          {group.reports.map((report) => renderReportItem(report))}
        </View>

        <View style={styles.groupActions}>
          <TouchableOpacity
            style={styles.viewButton}
            onPress={() => {
              console.log('View button pressed for:', group.propertyId);
              handleViewProperty(group.propertyId);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.viewButtonText}>Voir l'annonce</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.deleteButton,
              shouldAutoDelete && styles.deleteButtonWarning,
            ]}
            onPress={() => {
              console.log('Delete button pressed for:', group.propertyId);
              console.log('Group data:', group);
              handleDeleteProperty(group);
            }}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.deleteButtonText}>Supprimer</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Chargement des signalements...</Text>
      </View>
    );
  }

  if (reportGroups.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>✅ Aucun signalement en attente</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Gestion des signalements</Text>
        <Text style={styles.headerSubtitle}>
          {reportGroups.length} annonce(s) signalée(s)
        </Text>
      </View>
      <FlatList
        data={reportGroups}
        renderItem={renderGroup}
        keyExtractor={(item) => item.propertyId}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.listContent}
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
  groupContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  groupContainerWarning: {
    borderWidth: 2,
    borderColor: '#FF3B30',
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  groupHeaderLeft: {
    flex: 1,
    marginRight: 12,
  },
  propertyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  propertyOwner: {
    fontSize: 13,
    color: '#8E8E93',
  },
  reportCountBadge: {
    backgroundColor: '#FF9500',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 32,
    alignItems: 'center',
  },
  reportCountBadgeWarning: {
    backgroundColor: '#FF3B30',
  },
  reportCountText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  warningBanner: {
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF3B30',
  },
  warningText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF3B30',
  },
  reportsList: {
    marginBottom: 16,
  },
  reportItem: {
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  reportReason: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
  },
  reportDate: {
    fontSize: 12,
    color: '#8E8E93',
  },
  reportDescription: {
    fontSize: 14,
    color: '#3C3C43',
    marginBottom: 8,
    lineHeight: 20,
  },
  reportFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reporterInfo: {
    fontSize: 12,
    color: '#8E8E93',
    fontStyle: 'italic',
  },
  dismissButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#E5E5EA',
    borderRadius: 6,
  },
  dismissButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E8E93',
  },
  groupActions: {
    flexDirection: 'row',
    gap: 12,
  },
  viewButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    alignItems: 'center',
  },
  viewButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  deleteButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#FF3B30',
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteButtonWarning: {
    backgroundColor: '#D32F2F',
  },
  deleteButtonText: {
    fontSize: 15,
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
});

export default ReportsManagementScreen;
