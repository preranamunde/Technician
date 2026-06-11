import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import ApiService from '../api/ApiService';

function AddVehicleScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('VIEW');
  const [loading, setLoading] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilterClient, setSelectedFilterClient] = useState(null);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [filterClientSearch, setFilterClientSearch] = useState('');

  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [showClientDropdown, setShowClientDropdown] = useState(false);

  const [showSubscriptionPicker, setShowSubscriptionPicker] = useState(false);
  const [showValidUptoPicker, setShowValidUptoPicker] = useState(false);
  const [showNextAvailableDatePicker, setShowNextAvailableDatePicker] = useState(false);

  const [subscriptionDate, setSubscriptionDate] = useState(null);
  const [validUptoDate, setValidUptoDate] = useState(null);
  const [nextAvailableDate, setNextAvailableDate] = useState(null);

  const safeForm = () => ({
    client_id: '',
    registration_number: '',
    make: '',
    model: '',
    chassis_number: '',
    engine_number: '',
    manufacturing_year: '2024',
    date_of_subscription: '',
    registration_valid_upto: '',
    next_available_date: '',
    next_available_place: '',
  });

  const [formData, setFormData] = useState(safeForm());

  useEffect(() => { fetchClients(); fetchVehicles(); }, []);

  useEffect(() => {
    if (activeTab === 'VIEW') fetchVehicles();
  }, [activeTab]);

  useEffect(() => {
    let base = vehicles;
    if (selectedFilterClient) {
      base = base.filter((v) =>
        v.client_id === selectedFilterClient._id ||
        v.clientId === selectedFilterClient._id
      );
    }
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      base = base.filter((vehicle) =>
        vehicle.make?.toLowerCase().includes(query) ||
        vehicle.model?.toLowerCase().includes(query) ||
        vehicle.registration_number?.toLowerCase().includes(query) ||
        vehicle.manufacturing_year?.toString().includes(query)
      );
    }
    setFilteredVehicles(base);
  }, [searchQuery, vehicles, selectedFilterClient]);

  const formatDate = (date) => {
    if (!date) return '';
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();
    return `${d}/${m}/${y}`;
  };

  const fetchClients = async () => {
    try {
      const response = await ApiService.getAllClients();
      if (response.success) setClients(response.data);
    } catch (error) {
      console.error('Fetch clients error:', error);
    }
  };

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const response = await ApiService.getAllVehicles();
      if (response.success) {
        setVehicles(response.data);
        setFilteredVehicles(response.data);
      } else {
        Alert.alert('Error', response.message || 'Failed to fetch vehicles');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch vehicles');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value == null ? '' : String(value) }));
  };

  const handleClientSelect = (client) => {
    setSelectedClient(client);
    setFormData({ ...formData, client_id: client._id });
    setShowClientDropdown(false);
  };

  const resetForm = () => {
    setFormData(safeForm());
    setSelectedClient(null);
    setSubscriptionDate(null);
    setValidUptoDate(null);
    setNextAvailableDate(null);
  };

  const handleSubscriptionDateChange = (event, selectedDate) => {
    setShowSubscriptionPicker(false);
    if (event.type === 'dismissed') return;
    if (selectedDate) {
      setSubscriptionDate(selectedDate);
      setFormData((prev) => ({ ...prev, date_of_subscription: formatDate(selectedDate) }));
    }
  };

  const handleValidUptoDateChange = (event, selectedDate) => {
    setShowValidUptoPicker(false);
    if (event.type === 'dismissed') return;
    if (selectedDate) {
      setValidUptoDate(selectedDate);
      setFormData((prev) => ({ ...prev, registration_valid_upto: formatDate(selectedDate) }));
    }
  };

  const handleNextAvailableDateChange = (event, selectedDate) => {
    setShowNextAvailableDatePicker(false);
    if (event.type === 'dismissed') return;
    if (selectedDate) {
      setNextAvailableDate(selectedDate);
      setFormData((prev) => ({ ...prev, next_available_date: formatDate(selectedDate) }));
    }
  };

  const isDuplicateError = (msg = '') => {
    const lower = msg.toLowerCase();
    return (
      lower.includes('duplicate') ||
      lower.includes('already exists') ||
      lower.includes('e11000') ||
      lower.includes('registration_number')
    );
  };

  const handleSubmit = async () => {
    if (!selectedClient) {
      Alert.alert('Error', 'Please select a client');
      return;
    }

    const regNum    = (formData.registration_number      ?? '').trim().toUpperCase();
    const make      = (formData.make                     ?? '').trim();
    const model     = (formData.model                    ?? '').trim();
    const chassis   = (formData.chassis_number           ?? '').trim().toUpperCase();
    const engine    = (formData.engine_number            ?? '').trim().toUpperCase();
    const subDate   = (formData.date_of_subscription     ?? '').trim();
    const validUpto = (formData.registration_valid_upto  ?? '').trim();

    if (!regNum || !make || !model || !chassis || !engine || !subDate || !validUpto) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    const vehicleRegex = /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,2}[0-9]{4}$/;
    if (!vehicleRegex.test(regNum)) {
      Alert.alert('Error', 'Please enter a valid vehicle number (e.g., MH12AB1234)');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        registration_number:  regNum,
        make,
        model,
        chassis_number:       chassis,
        engine_number:        engine,
        manufacturing_year:   parseInt(formData.manufacturing_year ?? '2024', 10),
        date_of_subscription: subDate,
        regn_valid_upto:      validUpto,
        next_available_date:  (formData.next_available_date  ?? '') || null,
        next_available_place: (formData.next_available_place ?? '') || null,
      };

      const response = await ApiService.addVehicle(payload);
      if (response.success) {
        Alert.alert('Success', response.message || 'Vehicle added successfully!', [
          { text: 'OK', onPress: () => { resetForm(); setActiveTab('VIEW'); } },
        ]);
      } else {
        if (isDuplicateError(response.message)) {
          Alert.alert('Already Exists', `Vehicle "${regNum}" already exists. Please check the registration number.`);
        } else {
          Alert.alert('Error', response.message || 'Failed to add vehicle');
        }
      }
    } catch (error) {
      const errMsg = error?.message ?? '';
      if (isDuplicateError(errMsg)) {
        Alert.alert('Already Exists', `Vehicle "${regNum}" already exists. Please check the registration number.`);
      } else {
        Alert.alert('Error', errMsg || 'Failed to add vehicle. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // ─── CLIENT DROPDOWN MODAL ───────────────────────────────────────────────────
  const ClientDropdownModal = () => (
    <Modal
      visible={showClientDropdown}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowClientDropdown(false)}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={() => setShowClientDropdown(false)}
      >
        <View style={styles.dropdownModal} onStartShouldSetResponder={() => true}>
          <View style={styles.dropdownHeader}>
            <Text style={styles.dropdownTitle}>Select Client</Text>
            <TouchableOpacity onPress={() => setShowClientDropdown(false)}>
              <Icon name="close" size={24} color="#ffffff" />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.dropdownList}>
            {clients.length === 0 ? (
              <View style={styles.emptyDropdown}>
                <Text style={styles.emptyDropdownText}>No clients available</Text>
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={() => { setShowClientDropdown(false); fetchClients(); }}
                >
                  <Icon name="refresh" size={20} color="#d4a574" />
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : (
              clients.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.dropdownItem}
                  onPress={() => handleClientSelect(item)}
                >
                  <View style={styles.dropdownItemContent}>
                    <Text style={styles.dropdownItemText}>{item.entityName}</Text>
                    <Text style={styles.dropdownItemSubtext}>
                      {item.clientContactName} • {item.mobileNumber}
                    </Text>
                  </View>
                  <Icon name="check-circle" size={20} color="#d4a574" />
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  // ─── DATE INPUT FIELD ───────────────────────────────────────────────────────
  const DateInputField = ({ label, value, onPress }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity style={styles.dateInputRow} onPress={onPress} activeOpacity={0.8}>
        <Text style={value ? styles.dateInputText : styles.dateInputPlaceholder}>
          {value || 'DD/MM/YYYY'}
        </Text>
        <View style={styles.calendarIconBox}>
          <Icon name="calendar-month" size={20} color="#d4a574" />
        </View>
      </TouchableOpacity>
    </View>
  );

  // ─── ADD TAB ────────────────────────────────────────────────────────────────
  const renderAddTab = () => (
    <View style={styles.content}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>VEHICLE DETAILS</Text>

        {/* Client */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Client *</Text>
          <TouchableOpacity
            style={styles.dropdownTrigger}
            onPress={() => setShowClientDropdown(true)}
          >
            <TextInput
              style={styles.dropdownInput}
              placeholder="Select Client"
              placeholderTextColor="#4a5568"
              value={selectedClient ? selectedClient.entityName : ''}
              editable={false}
              pointerEvents="none"
            />
            <Icon name="chevron-down" size={24} color="#d4a574" style={styles.dropdownIcon} />
          </TouchableOpacity>
          {selectedClient && (
            <View style={styles.selectedClientInfo}>
              <Icon name="account-check" size={16} color="#d4a574" />
              <Text style={styles.selectedClientText}>
                {selectedClient.clientContactName} • {selectedClient.mobileNumber}
              </Text>
            </View>
          )}
        </View>

        {/* Registration Number */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Registration Number *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. MH12AB1234"
            placeholderTextColor="#4a5568"
            value={formData.registration_number}
            onChangeText={(value) => handleInputChange('registration_number', (value || '').toUpperCase())}
            autoCapitalize="characters"
            maxLength={10}
          />
        </View>

        {/* Make */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Make *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. BMW"
            placeholderTextColor="#4a5568"
            value={formData.make}
            onChangeText={(value) => handleInputChange('make', value)}
          />
        </View>

        {/* Model */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Model *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. X5"
            placeholderTextColor="#4a5568"
            value={formData.model}
            onChangeText={(value) => handleInputChange('model', value)}
          />
        </View>

        {/* Chassis Number */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Chassis Number *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. MA1TB2S10M6001234"
            placeholderTextColor="#4a5568"
            value={formData.chassis_number}
            onChangeText={(value) => handleInputChange('chassis_number', (value || '').toUpperCase())}
            autoCapitalize="characters"
            maxLength={17}
          />
        </View>

        {/* Engine Number */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Engine Number *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. K15B1234567"
            placeholderTextColor="#4a5568"
            value={formData.engine_number}
            onChangeText={(value) => handleInputChange('engine_number', (value || '').toUpperCase())}
            autoCapitalize="characters"
          />
        </View>

        {/* Manufacturing Year */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Manufacturing Year *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 2024"
            placeholderTextColor="#4a5568"
            value={formData.manufacturing_year}
            onChangeText={(value) => handleInputChange('manufacturing_year', value)}
            keyboardType="number-pad"
            maxLength={4}
          />
        </View>

        {/* Date of Subscription */}
        <DateInputField
          label="Date of Subscription *"
          value={formData.date_of_subscription}
          onPress={() => setShowSubscriptionPicker(true)}
        />

        {/* Registration Valid Upto */}
        <DateInputField
          label="Regn Valid Upto *"
          value={formData.registration_valid_upto}
          onPress={() => setShowValidUptoPicker(true)}
        />

        {/* Divider */}
        <View style={styles.sectionDivider} />
        <Text style={styles.sectionSubTitle}>AVAILABILITY</Text>

        {/* Next Available Date */}
        <DateInputField
          label="Next Available Date"
          value={formData.next_available_date}
          onPress={() => setShowNextAvailableDatePicker(true)}
        />

        {/* Next Available Place */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Next Available Place</Text>
          <View style={styles.placeInputWrapper}>
            <Icon name="map-marker-outline" size={20} color="#d4a574" style={styles.placeIcon} />
            <TextInput
              style={styles.placeInput}
              placeholder="e.g. Mumbai, Andheri West"
              placeholderTextColor="#4a5568"
              value={formData.next_available_place}
              onChangeText={(value) => handleInputChange('next_available_place', value)}
              autoCapitalize="words"
            />
          </View>
        </View>
      </View>

      {/* Submit Button */}
      <View style={styles.buttonSection}>
        <TouchableOpacity
          style={[styles.addButton, loading && styles.addButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#0f1419" />
          ) : (
            <>
              <Icon name="car-plus" size={20} color="#0f1419" style={styles.buttonIcon} />
              <Text style={styles.addButtonText}>Add Vehicle</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  // ─── VIEW TAB ───────────────────────────────────────────────────────────────
  const renderViewTab = () => (
    <View style={styles.content}>
      <View style={styles.searchContainer}>
        {/* Search bar */}
        <View style={styles.searchBar}>
          <Icon name="magnify" size={20} color="#8b92a0" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by make, model, registration..."
            placeholderTextColor="#4a5568"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="close-circle" size={20} color="#8b92a0" />
            </TouchableOpacity>
          )}
        </View>

        {/* Client filter */}
        <View style={styles.filterClientWrapper}>
          <TouchableOpacity
            style={styles.filterClientTrigger}
            onPress={() => { setFilterClientSearch(''); setShowFilterDropdown(true); }}
            activeOpacity={0.8}
          >
            <Icon name="account-filter-outline" size={18} color="#d4a574" />
            <Text
              style={selectedFilterClient ? styles.filterClientSelected : styles.filterClientPlaceholder}
              numberOfLines={1}
            >
              {selectedFilterClient ? selectedFilterClient.entityName : 'Filter by Client'}
            </Text>
            {selectedFilterClient ? (
              <TouchableOpacity
                onPress={(e) => { e.stopPropagation(); setSelectedFilterClient(null); }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Icon name="close-circle" size={18} color="#8b92a0" />
              </TouchableOpacity>
            ) : (
              <Icon name="chevron-down" size={18} color="#8b92a0" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Filter Client Modal */}
      <Modal
        visible={showFilterDropdown}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowFilterDropdown(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowFilterDropdown(false)}
        >
          <View style={styles.dropdownModal} onStartShouldSetResponder={() => true}>
            <View style={styles.dropdownHeader}>
              <Text style={styles.dropdownTitle}>Filter by Client</Text>
              <TouchableOpacity onPress={() => setShowFilterDropdown(false)}>
                <Icon name="close" size={24} color="#ffffff" />
              </TouchableOpacity>
            </View>
            <View style={styles.filterSearchBar}>
              <Icon name="magnify" size={18} color="#8b92a0" />
              <TextInput
                style={styles.filterSearchInput}
                placeholder="Search client..."
                placeholderTextColor="#4a5568"
                value={filterClientSearch}
                onChangeText={setFilterClientSearch}
                autoFocus
              />
              {filterClientSearch.length > 0 && (
                <TouchableOpacity onPress={() => setFilterClientSearch('')}>
                  <Icon name="close-circle" size={18} color="#8b92a0" />
                </TouchableOpacity>
              )}
            </View>
            <ScrollView style={styles.dropdownList}>
              {clients
                .filter((c) =>
                  !filterClientSearch.trim() ||
                  c.entityName?.toLowerCase().includes(filterClientSearch.toLowerCase()) ||
                  c.clientContactName?.toLowerCase().includes(filterClientSearch.toLowerCase())
                )
                .map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.dropdownItem}
                    onPress={() => { setSelectedFilterClient(item); setShowFilterDropdown(false); }}
                  >
                    <View style={styles.dropdownItemContent}>
                      <Text style={styles.dropdownItemText}>{item.entityName}</Text>
                      <Text style={styles.dropdownItemSubtext}>
                        {item.clientContactName} • {item.mobileNumber}
                      </Text>
                    </View>
                    {selectedFilterClient?._id === item._id && (
                      <Icon name="check-circle" size={20} color="#d4a574" />
                    )}
                  </TouchableOpacity>
                ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#d4a574" />
          <Text style={styles.loadingText}>Loading vehicles...</Text>
        </View>
      ) : filteredVehicles.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="car-off" size={64} color="#2d3748" />
          <Text style={styles.emptyText}>
            {searchQuery ? 'No vehicles found' : 'No vehicles available'}
          </Text>
          <Text style={styles.emptySubText}>
            {searchQuery
              ? 'Try a different search term'
              : 'Add your first vehicle using the ADD tab'}
          </Text>
        </View>
      ) : (
        filteredVehicles.map((vehicle, index) => (
          <TouchableOpacity
            key={vehicle._id || index}
            style={styles.vehicleCard}
            onPress={() => navigation.navigate('VehicleDetail', { vehicle })}
            activeOpacity={0.85}
          >
            <View style={styles.cardHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardRegNumber}>
                  {vehicle.registration_number || 'N/A'}
                </Text>
                <Text style={styles.cardBrand}>
                  {vehicle.make || 'N/A'}{' '}
                  <Text style={styles.cardModel}>{vehicle.model || 'N/A'}</Text>
                </Text>
              </View>
              <View style={styles.statusBadgeTop}>
                <Icon name="check-circle" size={13} color="#10b981" />
                <Text style={styles.statusTextTop}>Active</Text>
              </View>
            </View>

            <View style={styles.cardDivider} />

            <View style={styles.cardDetails}>
              <View style={styles.cardDetailItem}>
                <Text style={styles.cardDetailLabel}>Subscribed</Text>
                <Text style={styles.cardDetailValue}>
                  {vehicle.date_of_subscription ||
                    vehicle.dateOfSubscription ||
                    vehicle.subscription_date ||
                    vehicle.subscriptionDate ||
                    '01/01/2025'}
                </Text>
              </View>
              <View style={styles.cardDetailSep} />
              <View style={styles.cardDetailItem}>
                <Text style={styles.cardDetailLabel}>Valid Upto</Text>
                <Text style={[styles.cardDetailValue, styles.validUpto]}>
                  {vehicle.regn_valid_upto ||
                    vehicle.registration_valid_upto ||
                    vehicle.registrationValidUpto ||
                    vehicle.valid_upto ||
                    vehicle.validUpto ||
                    '31/12/2025'}
                </Text>
              </View>
              {(vehicle.next_available_date || vehicle.nextAvailableDate) && (
                <>
                  <View style={styles.cardDetailSep} />
                  <View style={styles.cardDetailItem}>
                    <Text style={styles.cardDetailLabel}>Next Available</Text>
                    <Text style={[styles.cardDetailValue, styles.nextAvailable]}>
                      {vehicle.next_available_date || vehicle.nextAvailableDate}
                    </Text>
                  </View>
                </>
              )}
            </View>

            {(vehicle.next_available_place || vehicle.nextAvailablePlace) && (
              <View style={styles.placePill}>
                <Icon name="map-marker-outline" size={13} color="#60a5fa" />
                <Text style={styles.placePillText}>
                  {vehicle.next_available_place || vehicle.nextAvailablePlace}
                </Text>
              </View>
            )}

            <View style={styles.cardDivider} />

            <View style={styles.cardFooter}>
              <TouchableOpacity
                style={styles.kycButton}
                onPress={(e) => {
                  e.stopPropagation();
                  navigation.navigate('VehicleKYC', { vehicle });
                }}
                activeOpacity={0.8}
              >
                <Icon name="file-document-check-outline" size={15} color="#0f1419" />
                <Text style={styles.kycButtonText}>KYC</Text>
              </TouchableOpacity>
              <View style={styles.tapHint}>
                <Icon name="chevron-right" size={16} color="#4a5568" />
                <Text style={styles.tapHintText}>Tap to view full details</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Icon name="arrow-left" size={24} color="#d4a574" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Add Vehicles</Text>
            {activeTab === 'VIEW' ? (
              <TouchableOpacity onPress={fetchVehicles} disabled={loading}>
                <Icon name="refresh" size={24} color="#d4a574" />
              </TouchableOpacity>
            ) : (
              <View style={styles.backButton} />
            )}
          </View>

          {/* Tabs */}
          <View style={styles.tabBar}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'VIEW' && styles.tabActive]}
              onPress={() => setActiveTab('VIEW')}
            >
              <Text style={[styles.tabText, activeTab === 'VIEW' && styles.tabTextActive]}>VIEW</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'ADD' && styles.tabActive]}
              onPress={() => setActiveTab('ADD')}
            >
              <Text style={[styles.tabText, activeTab === 'ADD' && styles.tabTextActive]}>ADD</Text>
            </TouchableOpacity>
          </View>

          {activeTab === 'VIEW' ? renderViewTab() : renderAddTab()}
        </ScrollView>
      </KeyboardAvoidingView>

      <ClientDropdownModal />

      {showSubscriptionPicker && (
        <DateTimePicker
          value={subscriptionDate || new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleSubscriptionDateChange}
          minimumDate={new Date(2000, 0, 1)}
          maximumDate={new Date(2100, 11, 31)}
        />
      )}

      {showValidUptoPicker && (
        <DateTimePicker
          value={validUptoDate || new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleValidUptoDateChange}
          minimumDate={new Date(2000, 0, 1)}
          maximumDate={new Date(2100, 11, 31)}
        />
      )}

      {showNextAvailableDatePicker && (
        <DateTimePicker
          value={nextAvailableDate || new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleNextAvailableDateChange}
          minimumDate={new Date(2000, 0, 1)}
          maximumDate={new Date(2100, 11, 31)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#0f1419' },
  keyboardView:  { flex: 1 },
  scrollView:    { flex: 1 },
  scrollContent: { flexGrow: 1 },

  // ── Header ──
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    paddingTop: 5,
    backgroundColor: '#0f1419',
  },
  backButton:  { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#ffffff' },

  // ── Tabs ──
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginTop: -6,
    marginBottom: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#2A4A6F',
    alignItems: 'center',
  },
  tabActive:     { backgroundColor: '#D4A574', borderColor: '#D4A574' },
  tabText:       { fontSize: 14, fontWeight: '600', color: '#8B92A8', letterSpacing: 0.5 },
  tabTextActive: { color: '#0f1419' },

  // ── Search / Filter ──
  searchContainer: { marginBottom: 20 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a2332',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 2,
    gap: 12,
    borderWidth: 1,
    borderColor: '#2d3748',
  },
  searchInput: { flex: 1, fontSize: 15, color: '#ffffff', paddingVertical: 12 },

  filterClientWrapper: { marginTop: 10 },
  filterClientTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a2332',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: '#2d3748',
  },
  filterClientPlaceholder: { flex: 1, fontSize: 14, color: '#4a5568' },
  filterClientSelected:    { flex: 1, fontSize: 14, color: '#ffffff', fontWeight: '500' },

  filterSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f1419',
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    borderWidth: 1,
    borderColor: '#2d3748',
  },
  filterSearchInput: { flex: 1, fontSize: 14, color: '#ffffff', paddingVertical: 2 },

  // ── Form / Content ──
  content:      { padding: 20, paddingTop: 20 },
  section:      { marginBottom: 32 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#d4a574',
    letterSpacing: 1,
    marginBottom: 16,
    textAlign: 'center',
  },
  sectionDivider: { height: 1, backgroundColor: '#2d3748', marginVertical: 24 },
  sectionSubTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#60a5fa',
    letterSpacing: 1,
    marginBottom: 16,
    textAlign: 'center',
  },

  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, color: '#8b92a0', marginBottom: 8 },
  input: {
    backgroundColor: '#1a2332',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#ffffff',
    borderWidth: 1,
    borderColor: '#2d3748',
  },

  placeInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a2332',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2d3748',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  placeIcon:  { flexShrink: 0 },
  placeInput: { flex: 1, fontSize: 16, color: '#ffffff' },

  dateInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a2332',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2d3748',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  dateInputText:        { flex: 1, fontSize: 16, color: '#ffffff' },
  dateInputPlaceholder: { flex: 1, fontSize: 16, color: '#4a5568' },
  calendarIconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: 'rgba(212,165,116,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(212,165,116,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  dropdownTrigger: { position: 'relative' },
  dropdownInput: {
    backgroundColor: '#1a2332',
    borderWidth: 1,
    borderColor: '#2d3748',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    paddingRight: 50,
    fontSize: 16,
    color: '#ffffff',
  },
  dropdownIcon: { position: 'absolute', right: 16, top: 14 },
  selectedClientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: '#1a2332',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2d3748',
    marginTop: 8,
  },
  selectedClientText: { fontSize: 13, color: '#8b92a0', flex: 1 },

  // ── Modals ──
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dropdownModal: {
    backgroundColor: '#1a2332',
    borderRadius: 16,
    width: '100%',
    maxHeight: '70%',
    borderWidth: 1,
    borderColor: '#2d3748',
  },
  dropdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#2d3748',
  },
  dropdownTitle:        { fontSize: 18, fontWeight: '700', color: '#ffffff' },
  dropdownList:         { maxHeight: 400 },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2d3748',
  },
  dropdownItemContent:  { flex: 1, marginRight: 12 },
  dropdownItemText:     { fontSize: 16, color: '#ffffff', fontWeight: '600', marginBottom: 4 },
  dropdownItemSubtext:  { fontSize: 13, color: '#8b92a0' },
  emptyDropdown:        { padding: 40, alignItems: 'center' },
  emptyDropdownText:    { fontSize: 16, color: '#8b92a0', marginBottom: 16 },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1a2332',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d4a574',
    marginTop: 16,
  },
  retryButtonText: { color: '#d4a574', fontSize: 14, fontWeight: '600' },

  // ── Submit Button ──
  buttonSection:     { marginTop: 20, marginBottom: 40 },
  addButton: {
    backgroundColor: '#d4a574',
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addButtonDisabled: { opacity: 0.6 },
  addButtonText:     { fontSize: 16, fontWeight: '700', color: '#0f1419' },
  buttonIcon:        { marginRight: 4 },

  // ── Loading / Empty ──
  loadingContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  loadingText:      { color: '#8b92a0', fontSize: 16, marginTop: 16 },
  emptyContainer:   { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyText:        { color: '#ffffff', fontSize: 18, fontWeight: '600', marginTop: 16 },
  emptySubText:     { color: '#8b92a0', fontSize: 14, marginTop: 8, textAlign: 'center' },

  // ── Vehicle Card ──
  vehicleCard: {
    backgroundColor: '#1a2332',
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#2d3748',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardRegNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#d4a574',
    letterSpacing: 1,
    marginBottom: 4,
  },
  cardBrand: { fontSize: 14, fontWeight: '600', color: '#ffffff', marginTop: 2 },
  cardModel: { fontSize: 14, fontWeight: '400', color: '#8b92a0' },
  statusBadgeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16,185,129,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.3)',
  },
  statusTextTop:   { fontSize: 12, color: '#10b981', fontWeight: '600' },
  cardDivider:     { height: 1, backgroundColor: '#2d3748', marginVertical: 14 },
  cardDetails:     { flexDirection: 'row', alignItems: 'center' },
  cardDetailItem:  { flex: 1, alignItems: 'center' },
  cardDetailLabel: {
    fontSize: 10,
    color: '#4a5568',
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  cardDetailValue: { fontSize: 12, color: '#ffffff', fontWeight: '600', textAlign: 'center' },
  validUpto:       { color: '#d4a574' },
  nextAvailable:   { color: '#60a5fa' },
  cardDetailSep:   { width: 1, height: 36, backgroundColor: '#2d3748' },

  placePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(96,165,250,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(96,165,250,0.25)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  placePillText: { fontSize: 12, color: '#60a5fa', fontWeight: '500' },

  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  kycButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#d4a574',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  kycButtonText: { fontSize: 13, fontWeight: '700', color: '#0f1419', letterSpacing: 0.5 },
  tapHint:       { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tapHintText:   { fontSize: 11, color: '#4a5568' },
});

export default AddVehicleScreen;