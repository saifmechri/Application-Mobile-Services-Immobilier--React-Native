import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  TextInput,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Property, PropertyFilters, PropertyType, PropertyStatus } from '../../types';
import { getProperties } from '../../services/firebase/propertyService';
import { PropertyCard } from '../../components/property';
import { Button, Loading } from '../../components/common';
import { SearchStackParamList } from '../../navigation/RootNavigator';
import { colors, spacing, typography, shadows, borderRadius } from '../../styles/theme';

type SearchScreenNavigationProp = NativeStackNavigationProp<SearchStackParamList, 'SearchList'>;

interface Props {
  navigation: SearchScreenNavigationProp;
}

const SearchScreen: React.FC<Props> = ({ navigation }) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [allProperties, setAllProperties] = useState<Property[]>([]); // Store all fetched properties
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<PropertyFilters>({});
  const [searchText, setSearchText] = useState('');

  // Filter states
  const [selectedTypes, setSelectedTypes] = useState<PropertyType[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<PropertyStatus | null>(null);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [city, setCity] = useState('');

  // Load initial properties
  useEffect(() => {
    handleSearch();
  }, []);

  // Re-search when search text changes
  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearch();
    }, 500); // Debounce 500ms

    return () => clearTimeout(timer);
  }, [searchText]);

  const handleSearch = async () => {
    setLoading(true);
    try {
      // Get ALL properties without any Firestore filters
      const results = await getProperties({});
      setAllProperties(results); // Store all results for preview count
      
      // Start filtering - ALL CLIENT SIDE
      let filteredResults = [...results];
      
      // Filter by status - CLIENT SIDE
      if (selectedStatus) {
        filteredResults = filteredResults.filter(property =>
          property.status === selectedStatus
        );
      }
      
      // Filter by type - CLIENT SIDE
      if (selectedTypes.length > 0) {
        filteredResults = filteredResults.filter(property =>
          selectedTypes.includes(property.type)
        );
      }
      
      // Filter by city - CLIENT SIDE
      if (city.trim()) {
        const cityLower = city.toLowerCase();
        filteredResults = filteredResults.filter(property =>
          property.location.city.toLowerCase().includes(cityLower)
        );
      }
      
      // Filter by price - CLIENT SIDE
      const normalizedMinPrice = minPrice ? parseFloat(minPrice) : undefined;
      const normalizedMaxPrice = maxPrice ? parseFloat(maxPrice) : undefined;
      
      if (normalizedMinPrice || normalizedMaxPrice) {
        filteredResults = filteredResults.filter(property => {
          let priceToCompare = property.price;
          
          // For rentals, normalize to monthly price
          if (property.status === PropertyStatus.FOR_RENT && property.priceUnit === 'year') {
            priceToCompare = property.price / 12;
          }
          
          // Apply price filter
          if (normalizedMinPrice && priceToCompare < normalizedMinPrice) return false;
          if (normalizedMaxPrice && priceToCompare > normalizedMaxPrice) return false;
          
          return true;
        });
      }

      // Filter by search text if provided
      if (searchText.trim()) {
        const searchLower = searchText.toLowerCase();
        filteredResults = filteredResults.filter(property => 
          property.title.toLowerCase().includes(searchLower) ||
          property.description.toLowerCase().includes(searchLower) ||
          property.location.city.toLowerCase().includes(searchLower) ||
          property.location.region.toLowerCase().includes(searchLower) ||
          property.location.country.toLowerCase().includes(searchLower) ||
          property.location.address.toLowerCase().includes(searchLower)
        );
      }
      
      setProperties(filteredResults);
      setFilters({});
    } catch (error) {
      console.error('Error searching properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePropertyPress = (propertyId: string) => {
    navigation.navigate('PropertyDetail', { propertyId });
  };

  const toggleType = (type: PropertyType) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter(t => t !== type));
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const resetFilters = () => {
    setSelectedTypes([]);
    setSelectedStatus(null);
    setMinPrice('');
    setMaxPrice('');
    setCity('');
    setSearchText('');
  };

  const applyFilters = () => {
    setShowFilters(false);
    handleSearch();
  };

  // Calculate filtered count for button display - simulates filtering on allProperties
  const getFilteredCount = () => {
    let count = allProperties;
    
    // Apply status filter
    if (selectedStatus) {
      count = count.filter(property =>
        property.status === selectedStatus
      );
    }
    
    // Apply type filter
    if (selectedTypes.length > 0) {
      count = count.filter(property =>
        selectedTypes.includes(property.type)
      );
    }
    
    // Apply city filter
    if (city.trim()) {
      const cityLower = city.toLowerCase();
      count = count.filter(property =>
        property.location.city.toLowerCase().includes(cityLower)
      );
    }
    
    // Apply price filter
    const normalizedMinPrice = minPrice ? parseFloat(minPrice) : undefined;
    const normalizedMaxPrice = maxPrice ? parseFloat(maxPrice) : undefined;
    
    if (normalizedMinPrice || normalizedMaxPrice) {
      count = count.filter(property => {
        let priceToCompare = property.price;
        
        // For rentals, normalize to monthly price
        if (property.status === PropertyStatus.FOR_RENT && property.priceUnit === 'year') {
          priceToCompare = property.price / 12;
        }
        
        if (normalizedMinPrice && priceToCompare < normalizedMinPrice) return false;
        if (normalizedMaxPrice && priceToCompare > normalizedMaxPrice) return false;
        
        return true;
      });
    }
    
    // Apply search text filter
    if (searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      count = count.filter(property => 
        property.title.toLowerCase().includes(searchLower) ||
        property.description.toLowerCase().includes(searchLower) ||
        property.location.city.toLowerCase().includes(searchLower) ||
        property.location.region.toLowerCase().includes(searchLower) ||
        property.location.country.toLowerCase().includes(searchLower) ||
        property.location.address.toLowerCase().includes(searchLower)
      );
    }
    
    return count.length;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Rechercher</Text>
        {Platform.OS !== 'web' && (
          <TouchableOpacity
            style={styles.mapButton}
            onPress={() => navigation.navigate('MapView')}
          >
            <Text style={styles.mapButtonText}>Voir sur la carte</Text>
            <Ionicons name="map-outline" size={18} color={colors.primary} style={styles.mapIcon} />
          </TouchableOpacity>
        )}
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher une ville, un quartier..."
            placeholderTextColor={colors.textSecondary}
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(true)}
        >
          <Ionicons name="options-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <Loading message="Recherche en cours..." />
      ) : (
        <FlatList
          data={properties}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PropertyCard
              property={item}
              onPress={() => handlePropertyPress(item.id)}
            />
          )}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                Aucun bien ne correspond à vos critères
              </Text>
              <TouchableOpacity onPress={resetFilters}>
                <Text style={styles.resetLink}>Réinitialiser les filtres</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      {/* Filters Modal */}
      <Modal
        visible={showFilters}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filters</Text>
            <TouchableOpacity 
              onPress={() => setShowFilters(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={28} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {/* Price Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>
                {selectedStatus === PropertyStatus.FOR_RENT ? 'Prix mensuel (€)' : 'Prix (€)'}
              </Text>
              <View style={styles.priceInputsContainer}>
                <View style={styles.priceInputWrapper}>
                  <Text style={styles.priceLabel}>Minimum</Text>
                  <TextInput
                    style={styles.priceInput}
                    value={minPrice ? `€ ${minPrice}` : ''}
                    onChangeText={(text) => setMinPrice(text.replace(/[^0-9]/g, ''))}
                    keyboardType="numeric"
                    placeholder={selectedStatus === PropertyStatus.FOR_RENT ? '€ 500' : '€ 50000'}
                  />
                </View>
                <View style={styles.priceInputWrapper}>
                  <Text style={styles.priceLabel}>Maximum</Text>
                  <TextInput
                    style={styles.priceInput}
                    value={maxPrice ? `€ ${maxPrice}` : ''}
                    onChangeText={(text) => setMaxPrice(text.replace(/[^0-9]/g, ''))}
                    keyboardType="numeric"
                    placeholder={selectedStatus === PropertyStatus.FOR_RENT ? '€ 2000' : '€ 500000'}
                  />
                </View>
              </View>
            </View>

            {/* Property Status - À vendre / À louer */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Statut du bien</Text>
              <View style={styles.chipContainer}>
                <TouchableOpacity
                  style={[styles.statusChip, selectedStatus === PropertyStatus.FOR_SALE && styles.statusChipSelected]}
                  onPress={() => setSelectedStatus(selectedStatus === PropertyStatus.FOR_SALE ? null : PropertyStatus.FOR_SALE)}
                >
                  <Text style={[styles.statusChipText, selectedStatus === PropertyStatus.FOR_SALE && styles.statusChipTextSelected]}>
                    À vendre
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.statusChip, selectedStatus === PropertyStatus.FOR_RENT && styles.statusChipSelected]}
                  onPress={() => setSelectedStatus(selectedStatus === PropertyStatus.FOR_RENT ? null : PropertyStatus.FOR_RENT)}
                >
                  <Text style={[styles.statusChipText, selectedStatus === PropertyStatus.FOR_RENT && styles.statusChipTextSelected]}>
                    À louer
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Property type */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Type de bien</Text>
              <View style={styles.checkboxGroup}>
                <TouchableOpacity 
                  style={styles.checkboxRow}
                  onPress={() => toggleType(PropertyType.APARTMENT)}
                >
                  <View style={[
                    styles.checkbox,
                    selectedTypes.includes(PropertyType.APARTMENT) && styles.checkboxChecked
                  ]}>
                    {selectedTypes.includes(PropertyType.APARTMENT) && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>Appartement</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.checkboxRow}
                  onPress={() => toggleType(PropertyType.HOUSE)}
                >
                  <View style={[
                    styles.checkbox,
                    selectedTypes.includes(PropertyType.HOUSE) && styles.checkboxChecked
                  ]}>
                    {selectedTypes.includes(PropertyType.HOUSE) && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>Maison</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.checkboxRow}
                  onPress={() => toggleType(PropertyType.VILLA)}
                >
                  <View style={[
                    styles.checkbox,
                    selectedTypes.includes(PropertyType.VILLA) && styles.checkboxChecked
                  ]}>
                    {selectedTypes.includes(PropertyType.VILLA) && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>Villa</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.checkboxRow}
                  onPress={() => toggleType(PropertyType.OFFICE)}
                >
                  <View style={[
                    styles.checkbox,
                    selectedTypes.includes(PropertyType.OFFICE) && styles.checkboxChecked
                  ]}>
                    {selectedTypes.includes(PropertyType.OFFICE) && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>Bureau</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* City Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Ville</Text>
              <TextInput
                style={styles.cityInput}
                placeholder="Entrez une ville..."
                value={city}
                onChangeText={setCity}
              />
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity 
              style={styles.clearButton}
              onPress={resetFilters}
            >
              <Text style={styles.clearButtonText}>Tout effacer</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.applyButton}
              onPress={applyFilters}
            >
              <Text style={styles.applyButtonText}>
                Afficher {getFilteredCount()} {getFilteredCount() > 1 ? 'biens' : 'bien'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.round,
    gap: spacing.xs,
    borderWidth: 2,
    borderColor: colors.primary,
    ...shadows.sm,
  },
  mapIcon: {
    marginLeft: spacing.xs,
  },
  mapButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  searchInputWrapper: {
    flex: 1,
    height: 48,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    ...shadows.sm,
  },
  searchIcon: {
    marginRight: spacing.xs,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: colors.text,
  },
  filterButton: {
    width: 48,
    height: 48,
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
    ...shadows.sm,
  },
  listContent: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 16,
  },
  resetLink: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    ...typography.h2,
    color: colors.text,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  filterSection: {
    marginBottom: spacing.xl * 1.5,
  },
  filterLabel: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  priceInputsContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  priceInputWrapper: {
    flex: 1,
  },
  priceLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    fontWeight: '500',
  },
  priceInput: {
    height: 52,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  graphContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 80,
    gap: 2,
  },
  graphBar: {
    flex: 1,
    backgroundColor: '#000000',
    borderRadius: 2,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: borderRadius.sm,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: spacing.md,
    backgroundColor: colors.background,
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '700',
  },
  checkboxLabel: {
    ...typography.body,
    color: colors.text,
  },
  checkboxGroup: {
    gap: spacing.xs,
  },
  cityInput: {
    height: 48,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statusChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.round,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  statusChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  statusChipText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  statusChipTextSelected: {
    color: colors.background,
  },
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  clearButton: {
    flex: 1,
    height: 52,
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: borderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  clearButtonText: {
    ...typography.button,
    color: colors.primary,
  },
  applyButton: {
    flex: 1,
    height: 52,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  applyButtonText: {
    ...typography.button,
    color: colors.background,
  },
});

export default SearchScreen;
