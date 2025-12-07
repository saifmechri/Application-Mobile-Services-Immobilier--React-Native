import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MessagesStackParamList } from '../../navigation/RootNavigator';
import { useAuth } from '../../context/AuthContext';
import { Conversation } from '../../types';
import { getUserConversations } from '../../services/firebase/messageService';
import { getPropertyById } from '../../services/firebase/propertyService';
import { getUserById } from '../../services/firebase/userService';
import { useMessageListener } from '../../services/hooks/useMessageListener';
import { Loading } from '../../components/common';
import { colors, spacing, typography, shadows, borderRadius } from '../../styles/theme';

interface ConversationWithDetails extends Conversation {
  recipientName?: string;
  recipientAvatar?: string;
  propertyTitle?: string;
  propertyImage?: string;
}

type NavigationProp = NativeStackNavigationProp<MessagesStackParamList>;

const ChatListScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation<NavigationProp>();
  const [conversations, setConversations] = useState<ConversationWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Listen for new messages and play sound
  useMessageListener(user?.id);

  useFocusEffect(
    React.useCallback(() => {
      loadConversations();
    }, [user])
  );

  const loadConversations = async () => {
    if (!user) {
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      const convos = await getUserConversations(user.id);
      
      // Load additional details for each conversation
      const conversationsWithDetails = await Promise.all(
        convos.map(async (convo) => {
          const recipientId = convo.participants.find(id => id !== user.id);
          let recipientName = 'Utilisateur';
          let recipientAvatar = undefined;
          let propertyTitle = undefined;
          let propertyImage = undefined;

          // Get recipient details
          if (recipientId) {
            try {
              const recipient = await getUserById(recipientId);
              recipientName = recipient.name;
              recipientAvatar = recipient.avatar;
            } catch (error) {
              console.error('Error loading recipient:', error);
            }
          }

          // Get property details if exists
          if (convo.propertyId) {
            try {
              const property = await getPropertyById(convo.propertyId);
              if (property && property.title && property.images && property.images.length > 0) {
                propertyTitle = property.title;
                propertyImage = property.images[0];
              }
            } catch (error) {
              console.error('Error loading property:', error);
            }
          }

          return {
            ...convo,
            recipientName,
            recipientAvatar,
            propertyTitle,
            propertyImage,
          };
        })
      );

      setConversations(conversationsWithDetails);
    } catch (error) {
      console.error('Error loading conversations:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadConversations();
  };

  const handleConversationPress = (conversation: ConversationWithDetails) => {
    const recipientId = conversation.participants.find(id => id !== user?.id) || '';
    navigation.navigate('Chat', {
      conversationId: conversation.id,
      recipientId,
      propertyId: conversation.propertyId,
    });
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) {
      const minutes = Math.floor(diff / (1000 * 60));
      return `${minutes}m`;
    } else if (hours < 24) {
      return `${hours}h`;
    } else {
      const days = Math.floor(hours / 24);
      return `${days}j`;
    }
  };

  const renderConversation = ({ item }: { item: ConversationWithDetails }) => (
    <TouchableOpacity
      style={styles.conversationCard}
      onPress={() => handleConversationPress(item)}
      activeOpacity={0.7}
    >
      <Image
        source={{
          uri: item.recipientAvatar || 'https://via.placeholder.com/50',
        }}
        style={styles.avatar}
      />
      
      <View style={styles.conversationInfo}>
        <View style={styles.header}>
          <Text style={styles.recipientName} numberOfLines={1}>
            {item.recipientName}
          </Text>
          <Text style={styles.time}>
            {formatTime(item.lastMessageAt)}
          </Text>
        </View>
        
        {item.propertyTitle && (
          <Text style={styles.propertyTitle} numberOfLines={1}>
            📍 {item.propertyTitle}
          </Text>
        )}
        
        <Text style={styles.lastMessage} numberOfLines={2}>
          {item.lastMessage || 'Aucun message'}
        </Text>
      </View>

      {item.propertyImage && (
        <Image
          source={{ uri: item.propertyImage }}
          style={styles.propertyThumbnail}
        />
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return <Loading message="Chargement des conversations..." />;
  }

  if (!user) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          Connectez-vous pour voir vos messages
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Messages</Text>
        <Text style={styles.subtitle}>
          {conversations.length} conversation(s)
        </Text>
      </View>

      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={renderConversation}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>💬</Text>
            <Text style={styles.emptyText}>Aucune conversation</Text>
            <Text style={styles.emptySubtext}>
              Commencez à discuter avec les propriétaires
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
    backgroundColor: colors.surface,
  },
  headerContainer: {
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
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  listContent: {
    flexGrow: 1,
  },
  conversationCard: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    padding: spacing.md,
    marginHorizontal: spacing.md,
    marginVertical: spacing.xs,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    ...shadows.sm,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: borderRadius.round,
    backgroundColor: colors.surface,
  },
  conversationInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  recipientName: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  time: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
  },
  propertyTitle: {
    ...typography.bodySmall,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  lastMessage: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  propertyThumbnail: {
    width: 60,
    height: 60,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    marginLeft: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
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

export default ChatListScreen;
