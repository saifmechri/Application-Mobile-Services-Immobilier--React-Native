import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
  Timestamp,
  orderBy,
  getDoc,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { Report, ReportReason, ReportStatus } from '../../types';
import { deleteProperty, getPropertyById } from './propertyService';
import { notifyPropertyOwnerOfDeletion, notifyAdminOfNewReport } from './notificationService';

const REPORTS_COLLECTION = 'reports';

// Helper function to convert Firestore timestamps
const convertTimestamp = (data: any) => {
  if (data.createdAt?.toDate) {
    data.createdAt = data.createdAt.toDate();
  }
  if (data.reviewedAt?.toDate) {
    data.reviewedAt = data.reviewedAt.toDate();
  }
  return data;
};

// Create a new report
export const createReport = async (
  propertyId: string,
  reporterId: string,
  reporterName: string,
  reason: ReportReason,
  description: string
): Promise<string> => {
  console.log('Creating report for property:', propertyId);
  
  // Get property details for notification
  const property = await getPropertyById(propertyId);
  console.log('Property found:', property?.title);
  
  const docRef = await addDoc(collection(db, REPORTS_COLLECTION), {
    propertyId,
    reporterId,
    reporterName,
    reason,
    description,
    status: ReportStatus.PENDING,
    createdAt: Timestamp.now(),
  });
  
  console.log('Report created with ID:', docRef.id);
  
  // Notify admin about new report
  if (property) {
    const reasonLabels: Record<ReportReason, string> = {
      [ReportReason.SPAM]: 'Spam',
      [ReportReason.INAPPROPRIATE]: 'Contenu inapproprié',
      [ReportReason.FRAUD]: 'Fraude',
      [ReportReason.DUPLICATE]: 'Doublon',
      [ReportReason.WRONG_INFO]: 'Informations incorrectes',
      [ReportReason.OTHER]: 'Autre',
    };
    
    console.log('Notifying admins...');
    await notifyAdminOfNewReport(
      propertyId,
      property.title,
      reporterName,
      reasonLabels[reason]
    );
  }
  
  return docRef.id;
};

// Get all reports for a property
export const getReportsByProperty = async (propertyId: string): Promise<Report[]> => {
  const q = query(
    collection(db, REPORTS_COLLECTION),
    where('propertyId', '==', propertyId),
    orderBy('createdAt', 'desc')
  );
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(doc => {
    const data = convertTimestamp(doc.data());
    return { ...data, id: doc.id } as Report;
  });
};

// Count pending reports for a property
export const countPendingReports = async (propertyId: string): Promise<number> => {
  const q = query(
    collection(db, REPORTS_COLLECTION),
    where('propertyId', '==', propertyId),
    where('status', '==', ReportStatus.PENDING)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.size;
};

// Get all pending reports (for admin)
export const getAllPendingReports = async (): Promise<Report[]> => {
  const q = query(
    collection(db, REPORTS_COLLECTION),
    where('status', '==', ReportStatus.PENDING)
  );
  const querySnapshot = await getDocs(q);

  const reports = querySnapshot.docs.map(doc => {
    const data = convertTimestamp(doc.data());
    return { ...data, id: doc.id } as Report;
  });
  
  // Sort by createdAt on client side to avoid index requirement
  return reports.sort((a, b) => {
    const dateA = a.createdAt instanceof Date ? a.createdAt.getTime() : 0;
    const dateB = b.createdAt instanceof Date ? b.createdAt.getTime() : 0;
    return dateB - dateA;
  });
};

// Update report status
export const updateReportStatus = async (
  reportId: string,
  status: ReportStatus,
  reviewedBy?: string
): Promise<void> => {
  console.log('updateReportStatus called:', reportId, status);
  
  try {
    const docRef = doc(db, REPORTS_COLLECTION, reportId);
    
    // Check if report exists
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      console.log('Report not found:', reportId);
      throw new Error('Signalement introuvable');
    }
    
    const updateData: any = {
      status,
      reviewedAt: Timestamp.now(),
    };
    if (reviewedBy) {
      updateData.reviewedBy = reviewedBy;
    }
    
    console.log('Updating report with:', updateData);
    await updateDoc(docRef, updateData);
    console.log('Report status updated successfully');
  } catch (error) {
    console.error('Error in updateReportStatus:', error);
    throw error;
  }
};

// Check if user has already reported this property
export const hasUserReported = async (
  propertyId: string,
  userId: string
): Promise<boolean> => {
  const q = query(
    collection(db, REPORTS_COLLECTION),
    where('propertyId', '==', propertyId),
    where('reporterId', '==', userId)
  );
  const querySnapshot = await getDocs(q);
  return !querySnapshot.empty;
};

// Auto-delete property if it reaches threshold of 5 or more reports
// Returns true if property was deleted, false otherwise
export const checkAndAutoDeleteProperty = async (
  propertyId: string
): Promise<{ deleted: boolean; reportCount: number; propertyOwnerId?: string; propertyTitle?: string }> => {
  try {
    // Count pending reports
    const pendingCount = await countPendingReports(propertyId);
    
    if (pendingCount >= 5) {
      // Get property details before deletion
      const property = await getPropertyById(propertyId);
      
      if (!property) {
        return { deleted: false, reportCount: pendingCount };
      }
      
      const propertyOwnerId = property.userId;
      const propertyTitle = property.title;
      
      // Delete the property
      await deleteProperty(propertyId);
      
      // Mark all reports as reviewed
      const reports = await getReportsByProperty(propertyId);
      for (const report of reports) {
        if (report.status === ReportStatus.PENDING) {
          await updateReportStatus(report.id, ReportStatus.REVIEWED);
        }
      }
      
      // Send notification to property owner
      await notifyPropertyOwnerOfDeletion(
        propertyOwnerId,
        propertyTitle,
        propertyId,
        pendingCount
      );
      
      return { 
        deleted: true, 
        reportCount: pendingCount,
        propertyOwnerId,
        propertyTitle 
      };
    }
    
    return { deleted: false, reportCount: pendingCount };
  } catch (error) {
    console.error('Error in auto-delete check:', error);
    throw error;
  }
};
