import React, { useState, useEffect } from 'react';
import { Text, View, StyleSheet, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { Loading } from '../components/common';
import { subscribeToUnreadCount } from '../services/firebase/messageService';

// Auth Screens (to be created)
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Main Screens (to be created)
import HomeScreen from '../screens/properties/HomeScreen';
import PropertyDetailScreen from '../screens/properties/PropertyDetailScreen';
import SearchScreen from '../screens/properties/SearchScreen';
import AddPropertyScreen from '../screens/properties/AddPropertyScreen';
import MyListingsScreen from '../screens/properties/MyListingsScreen';
import MapViewScreen from '../screens/properties/MapViewScreen';
import LocationPickerScreen from '../screens/properties/LocationPickerScreen';
import ChatListScreen from '../screens/chat/ChatListScreen';
import ChatScreen from '../screens/chat/ChatScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import FavoritesScreen from '../screens/profile/FavoritesScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import ReportsManagementScreen from '../screens/admin/ReportsManagementScreen';
import PropertyApprovalsScreen from '../screens/admin/PropertyApprovalsScreen';
import NotificationsScreen from '../screens/notifications/NotificationsScreen';

// Navigation Types
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type HomeStackParamList = {
  HomeList: undefined;
  PropertyDetail: { propertyId: string };
  Chat: { conversationId: string; recipientId: string; propertyId?: string };
};

export type SearchStackParamList = {
  SearchList: undefined;
  MapView: undefined;
  PropertyDetail: { propertyId: string };
};

export type AddStackParamList = {
  AddProperty: { propertyId?: string };
  LocationPicker: {
    onLocationSelect?: (location: { latitude: number; longitude: number; address: string }) => void;
    initialLatitude?: number;
    initialLongitude?: number;
  };
};

export type ProfileStackParamList = {
  ProfileMain: undefined;
  MyListings: undefined;
  Favorites: undefined;
  EditProfile: undefined;
  ReportsManagement: undefined;
  PropertyApprovals: undefined;
  Notifications: undefined;
  PropertyDetail: { propertyId: string };
};

export type MessagesStackParamList = {
  ChatList: undefined;
  Chat: { conversationId: string; recipientId: string; propertyId?: string };
};

export type MainTabParamList = {
  Home: undefined;
  Search: undefined;
  Add: undefined;
  Messages: undefined;
  Profile: undefined;
};

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const SearchStack = createNativeStackNavigator<SearchStackParamList>();
const AddStack = createNativeStackNavigator<AddStackParamList>();
const MessagesStack = createNativeStackNavigator<MessagesStackParamList>();
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Auth Navigator
const AuthNavigator = () => {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
};

// Home Stack Navigator
const HomeNavigator = () => {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen 
        name="HomeList" 
        component={HomeScreen} 
        options={{ title: 'Accueil', headerShown: false }}
      />
      <HomeStack.Screen 
        name="PropertyDetail" 
        component={PropertyDetailScreen}
        options={{ title: 'Détails du bien' }}
      />
      <HomeStack.Screen 
        name="Chat" 
        component={ChatScreen}
        options={{ title: 'Messages' }}
      />
    </HomeStack.Navigator>
  );
};

// Search Stack Navigator
const SearchNavigator = () => {
  return (
    <SearchStack.Navigator>
      <SearchStack.Screen 
        name="SearchList" 
        component={SearchScreen}
        options={{ title: 'Rechercher', headerShown: false }}
      />
      <SearchStack.Screen 
        name="MapView" 
        component={MapViewScreen}
        options={{ title: 'Carte', headerShown: false }}
      />
      <SearchStack.Screen 
        name="PropertyDetail" 
        component={PropertyDetailScreen}
        options={{ title: 'Détails du bien' }}
      />
    </SearchStack.Navigator>
  );
};

// Add Stack Navigator
const AddNavigator = () => {
  return (
    <AddStack.Navigator>
      <AddStack.Screen 
        name="AddProperty" 
        component={AddPropertyScreen}
        options={{ title: 'Ajouter un bien' }}
      />
      {Platform.OS !== 'web' && (
        <AddStack.Screen 
          name="LocationPicker" 
          component={LocationPickerScreen}
          options={{ headerShown: false }}
        />
      )}
    </AddStack.Navigator>
  );
};

// Profile Stack Navigator
const ProfileNavigator = () => {
  return (
    <ProfileStack.Navigator>
      <ProfileStack.Screen 
        name="ProfileMain" 
        component={ProfileScreen}
        options={{ title: 'Profil', headerShown: false }}
      />
      <ProfileStack.Screen 
        name="MyListings" 
        component={MyListingsScreen}
        options={{ title: 'Mes annonces' }}
      />
      <ProfileStack.Screen 
        name="Favorites" 
        component={FavoritesScreen}
        options={{ title: 'Mes favoris' }}
      />
      <ProfileStack.Screen 
        name="EditProfile" 
        component={EditProfileScreen}
        options={{ title: 'Modifier le profil' }}
      />
      <ProfileStack.Screen 
        name="ReportsManagement" 
        component={ReportsManagementScreen}
        options={{ title: 'Gestion des signalements' }}
      />
      <ProfileStack.Screen 
        name="PropertyApprovals" 
        component={PropertyApprovalsScreen}
        options={{ title: 'Validation des annonces' }}
      />
      <ProfileStack.Screen 
        name="Notifications" 
        component={NotificationsScreen}
        options={{ title: 'Notifications' }}
      />
      <ProfileStack.Screen 
        name="PropertyDetail" 
        component={PropertyDetailScreen}
        options={{ title: 'Détails de l\'annonce' }}
      />
    </ProfileStack.Navigator>
  );
};

// Messages Stack Navigator
const MessagesNavigator = () => {
  return (
    <MessagesStack.Navigator>
      <MessagesStack.Screen 
        name="ChatList" 
        component={ChatListScreen}
        options={{ headerShown: false }}
      />
      <MessagesStack.Screen 
        name="Chat" 
        component={ChatScreen}
        options={{ title: 'Chat' }}
      />
    </MessagesStack.Navigator>
  );
};

// Messages Tab Icon with Badge
const MessagesTabIcon: React.FC<{ color: string; size: number }> = ({ color, size }) => {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) {
      console.log('MessagesTabIcon: No user logged in');
      setUnreadCount(0);
      return;
    }

    console.log('MessagesTabIcon: Setting up unread count subscription for user:', user.id);

    const unsubscribe = subscribeToUnreadCount(user.id, (count) => {
      console.log('MessagesTabIcon: Received unread count update:', count);
      setUnreadCount(count);
    });

    return () => {
      console.log('MessagesTabIcon: Cleaning up subscription');
      unsubscribe();
    };
  }, [user]);

  console.log('MessagesTabIcon rendering with badge:', unreadCount);

  return (
    <View style={styles.iconContainer}>
      <Ionicons name="chatbubble-outline" size={size} color={color} />
      {unreadCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </Text>
        </View>
      )}
    </View>
  );
};

// Main Tab Navigator
const MainNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#FF385C',
        tabBarInactiveTintColor: '#717171',
        tabBarStyle: {
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
          borderTopWidth: 1,
          borderTopColor: '#EBEBEB',
          backgroundColor: '#FFFFFF',
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeNavigator}
        options={{
          tabBarLabel: 'Explorer',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Search" 
        component={SearchNavigator}
        options={{
          tabBarLabel: 'Rechercher',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="search-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Add" 
        component={AddNavigator}
        options={{
          tabBarLabel: 'Ajouter',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add-circle-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Messages" 
        component={MessagesNavigator}
        options={{
          tabBarLabel: 'Messages',
          tabBarIcon: ({ color, size }) => <MessagesTabIcon color={color} size={size} />,
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileNavigator}
        options={{
          tabBarLabel: 'Profil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            // Reset the Profile stack to ProfileMain when tab is pressed
            const state = navigation.getState();
            const profileRoute = state.routes.find((r: any) => r.name === 'Profile');
            
            if (profileRoute && (profileRoute as any).state?.routes?.length > 1) {
              // If there are nested routes, reset to ProfileMain
              e.preventDefault();
              navigation.reset({
                index: 0,
                routes: [{ name: 'Profile' }],
              });
            }
          },
        })}
      />
    </Tab.Navigator>
  );
};

// Simple Tab Icon Component
const TabIcon: React.FC<{ icon: string; label: string; color: string; focused: boolean; badge?: number }> = ({ icon, color, focused, badge }) => {
  return (
    <View style={styles.iconContainer}>
      <View style={[styles.iconWrapper, focused && styles.iconWrapperFocused]}>
        <Text style={[styles.iconText, { color }]}>{icon}</Text>
      </View>
      {badge !== undefined && badge > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {badge > 9 ? '9+' : badge}
          </Text>
        </View>
      )}
    </View>
  );
};

// Root Navigator
export const RootNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  return (
    <NavigationContainer>
      {user ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    position: 'relative',
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapperFocused: {
    // Peut ajouter des effets pour l'état actif
  },
  iconText: {
    fontSize: 24,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -6,
    backgroundColor: '#FF385C',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});
