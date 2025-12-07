import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { ReportReason } from '../../types';
import { 
  createReport, 
  hasUserReported, 
  checkAndAutoDeleteProperty 
} from '../../services/firebase/reportService';
import { colors, spacing, typography, shadows, borderRadius } from '../../styles/theme';

interface ReportModalProps {
  visible: boolean;
  propertyId: string;
  userId: string;
  userName: string;
  onClose: () => void;
  onSuccess: () => void;
}

const reportReasons = [
  { value: ReportReason.SPAM, label: 'Spam ou publicité' },
  { value: ReportReason.INAPPROPRIATE, label: 'Contenu inapproprié' },
  { value: ReportReason.FRAUD, label: 'Arnaque ou fraude' },
  { value: ReportReason.DUPLICATE, label: 'Annonce dupliquée' },
  { value: ReportReason.WRONG_INFO, label: 'Informations erronées' },
  { value: ReportReason.OTHER, label: 'Autre' },
];

const ReportModal: React.FC<ReportModalProps> = ({
  visible,
  propertyId,
  userId,
  userName,
  onClose,
  onSuccess,
}) => {
  const [selectedReason, setSelectedReason] = useState<ReportReason | null>(null);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedReason) {
      Alert.alert('Erreur', 'Veuillez sélectionner une raison');
      return;
    }

    if (!description.trim()) {
      Alert.alert('Erreur', 'Veuillez décrire le problème');
      return;
    }

    setSubmitting(true);

    try {
      // Check if user has already reported
      const alreadyReported = await hasUserReported(propertyId, userId);
      
      if (alreadyReported) {
        Alert.alert('Information', 'Vous avez déjà signalé cette annonce');
        onClose();
        return;
      }

      // Create report
      await createReport(propertyId, userId, userName, selectedReason, description);
      
      // Check if property should be auto-deleted (5+ reports)
      const autoDeleteResult = await checkAndAutoDeleteProperty(propertyId);
      
      if (autoDeleteResult.deleted) {
        Alert.alert(
          'Annonce supprimée',
          `Cette annonce a été automatiquement supprimée suite à ${autoDeleteResult.reportCount} signalements. Le propriétaire a été notifié.`,
          [{ text: 'OK', onPress: onSuccess }]
        );
      } else {
        Alert.alert(
          'Merci',
          'Votre signalement a été envoyé. Notre équipe va examiner cette annonce.',
          [{ text: 'OK', onPress: onSuccess }]
        );
      }
      
      // Reset form
      setSelectedReason(null);
      setDescription('');
      onClose();
    } catch (error) {
      console.error('Error submitting report:', error);
      Alert.alert('Erreur', 'Impossible d\'envoyer le signalement. Veuillez réessayer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Signaler cette annonce</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeIcon}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          <Text style={styles.sectionTitle}>Raison du signalement</Text>
          {reportReasons.map((reason) => (
            <TouchableOpacity
              key={reason.value}
              style={[
                styles.reasonOption,
                selectedReason === reason.value && styles.reasonOptionSelected,
              ]}
              onPress={() => setSelectedReason(reason.value)}
            >
              <View
                style={[
                  styles.radio,
                  selectedReason === reason.value && styles.radioSelected,
                ]}
              >
                {selectedReason === reason.value && <View style={styles.radioDot} />}
              </View>
              <Text style={styles.reasonLabel}>{reason.label}</Text>
            </TouchableOpacity>
          ))}

          <Text style={styles.sectionTitle}>Description (obligatoire)</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Décrivez le problème en détail..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />

          <Text style={styles.disclaimer}>
            Les signalements sont examinés par notre équipe. Les annonces recevant 5 signalements
            ou plus seront automatiquement supprimées.
          </Text>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={onClose}
            disabled={submitting}
          >
            <Text style={styles.cancelButtonText}>Annuler</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.submitButton, submitting && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            <Text style={styles.submitButtonText}>
              {submitting ? 'Envoi...' : 'Envoyer'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeIcon: {
    fontSize: 24,
    color: '#8E8E93',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 16,
    marginTop: 8,
  },
  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E5E5EA',
  },
  reasonOptionSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#FFF5F0',
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E5EA',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    borderColor: '#FF6B35',
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF6B35',
  },
  reasonLabel: {
    fontSize: 16,
    color: '#000000',
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 120,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    marginBottom: 16,
  },
  disclaimer: {
    fontSize: 13,
    color: '#8E8E93',
    lineHeight: 18,
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  button: {
    flex: 1,
    height: 52,
    borderRadius: borderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  cancelButton: {
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.border,
  },
  cancelButtonText: {
    ...typography.button,
    color: colors.text,
  },
  submitButton: {
    backgroundColor: colors.primary,
  },
  submitButtonText: {
    ...typography.button,
    color: colors.background,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});

export default ReportModal;
