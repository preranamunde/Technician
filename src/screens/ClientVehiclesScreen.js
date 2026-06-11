import React, { Component } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Modal,
  Animated,
  ActivityIndicator,
  Alert,
  TextInput,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import ApiService from '../api/ApiService';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Hardcoded issues for red status vehicles
const VEHICLE_ISSUES = [
  'GPS signal lost — device not responding',
  'Engine warning light detected',
  'Battery voltage critically low',
  'Overspeeding alert triggered',
  'Geofence boundary breached',
];

const getVehicleStatus = (index) => index % 3 === 2 ? 'issue' : 'active';

const getRandomIssue = (vehicleId) => {
  const seed = vehicleId ? vehicleId.charCodeAt(0) % VEHICLE_ISSUES.length : 0;
  return VEHICLE_ISSUES[seed];
};

const formatDate = (date) => {
  if (!date) return null;
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
};

class ClientVehiclesScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      vehicles:        [],
      vehiclesLoading: false,
      searchQuery:     '',

      // Date range
      fromDate:          null,
      toDate:            null,
      showFromPicker:    false,
      showToPicker:      false,
      // Android inline picker modal
      androidPickerFor:  null, // 'from' | 'to' | null
      androidPickerDate: new Date(),

      // Issue dialog
      issueModalVisible: false,
      issueVehicle:      null,
    };

    this.fadeAnim = new Animated.Value(0);
  }

  componentDidMount() {
    this.fetchAllVehicles();
  }

  // ─── API ─────────────────────────────────────────────────────────────────────

  fetchAllVehicles = async () => {
    this.setState({ vehiclesLoading: true, vehicles: [] });
    this.fadeAnim.setValue(0);
    try {
      const response = await ApiService.getAllVehicles();
      console.log('getAllVehicles response:', JSON.stringify(response));

      let data = [];
      if (!response.success) {
        throw new Error(response.message || 'Failed to fetch vehicles');
      }

      const payload = response.data;
      if (Array.isArray(payload)) {
        data = payload;
      } else if (payload && Array.isArray(payload.vehicles)) {
        data = payload.vehicles;
      } else if (payload && Array.isArray(payload.data)) {
        data = payload.data;
      }

      this.setState({ vehicles: data }, () => {
        Animated.timing(this.fadeAnim, {
          toValue: 1, duration: 380, useNativeDriver: true,
        }).start();
      });
    } catch (err) {
      console.log('fetchAllVehicles error:', err);
      Alert.alert('Error', err.message || 'Failed to load vehicles. Check your connection.');
    } finally {
      this.setState({ vehiclesLoading: false });
    }
  };

  // ─── Search / Filter ─────────────────────────────────────────────────────────

  getFilteredVehicles = () => {
    const { vehicles, searchQuery, fromDate, toDate } = this.state;
    const q = searchQuery.trim().toLowerCase();

    return vehicles.filter((v) => {
      if (q) {
        const reg   = (v.registration_number || '').toLowerCase();
        const model = (v.model || '').toLowerCase();
        const make  = (v.make || '').toLowerCase();
        if (!reg.includes(q) && !model.includes(q) && !make.includes(q)) return false;
      }

      if (fromDate || toDate) {
        const raw = v.created_at || v.createdAt || v.date;
        if (raw) {
          const vDate = new Date(raw);
          if (fromDate && vDate < fromDate) return false;
          if (toDate) {
            const endOfDay = new Date(toDate);
            endOfDay.setHours(23, 59, 59, 999);
            if (vDate > endOfDay) return false;
          }
        }
      }

      return true;
    });
  };

  // ─── Date Picker Handlers ─────────────────────────────────────────────────────

  openPicker = (field) => {
    if (Platform.OS === 'ios') {
      this.setState({ showFromPicker: field === 'from', showToPicker: field === 'to' });
    } else {
      const currentDate =
        field === 'from'
          ? this.state.fromDate || new Date()
          : this.state.toDate || new Date();
      this.setState({ androidPickerFor: field, androidPickerDate: currentDate });
    }
  };

  onDateChange = (event, selectedDate) => {
    const { androidPickerFor, showFromPicker, showToPicker } = this.state;

    if (Platform.OS === 'android') {
      if (event.type === 'dismissed') {
        this.setState({ androidPickerFor: null });
        return;
      }
      if (selectedDate) {
        if (androidPickerFor === 'from') {
          const toDate = this.state.toDate;
          if (toDate && selectedDate > toDate) {
            Alert.alert('Invalid Range', '"From" date cannot be after "To" date.');
          } else {
            this.setState({ fromDate: selectedDate });
          }
        } else {
          const fromDate = this.state.fromDate;
          if (fromDate && selectedDate < fromDate) {
            Alert.alert('Invalid Range', '"To" date cannot be before "From" date.');
          } else {
            this.setState({ toDate: selectedDate });
          }
        }
      }
      this.setState({ androidPickerFor: null });
      return;
    }

    if (selectedDate) {
      if (showFromPicker) {
        const toDate = this.state.toDate;
        if (toDate && selectedDate > toDate) {
          Alert.alert('Invalid Range', '"From" date cannot be after "To" date.');
        } else {
          this.setState({ fromDate: selectedDate, showFromPicker: false });
        }
      } else if (showToPicker) {
        const fromDate = this.state.fromDate;
        if (fromDate && selectedDate < fromDate) {
          Alert.alert('Invalid Range', '"To" date cannot be before "From" date.');
        } else {
          this.setState({ toDate: selectedDate, showToPicker: false });
        }
      }
    } else {
      this.setState({ showFromPicker: false, showToPicker: false });
    }
  };

  clearDateRange = () => {
    this.setState({ fromDate: null, toDate: null });
  };

  // ─── Card Press Handler ───────────────────────────────────────────────────────

  handleCardPress = (vehicle, status) => {
    if (status === 'issue') {
      this.setState({ issueModalVisible: true, issueVehicle: vehicle });
    }
  };

  closeIssueModal = () => {
    this.setState({ issueModalVisible: false, issueVehicle: null });
  };

  // ─── Render: Issue Modal ──────────────────────────────────────────────────────

  renderIssueModal = () => {
    const { issueModalVisible, issueVehicle } = this.state;
    if (!issueVehicle) return null;

    const issue = getRandomIssue(issueVehicle._id || issueVehicle.registration_number);

    return (
      <Modal
        visible={issueModalVisible}
        transparent
        animationType="fade"
        onRequestClose={this.closeIssueModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>

            <View style={styles.modalHeader}>
              <View style={styles.modalAlertIcon}>
                <Text style={styles.modalAlertIconText}>⚠️</Text>
              </View>
              <TouchableOpacity style={styles.modalCloseBtn} onPress={this.closeIssueModal}>
                <Text style={styles.modalCloseBtnText}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalTitle}>Vehicle Issue Detected</Text>
            <Text style={styles.modalSubtitle}>This vehicle has reported a problem</Text>

            <View style={styles.modalVehicleRow}>
              <View style={styles.modalVehicleIcon}>
                <Text style={{ fontSize: 22 }}>🚙</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalVehicleReg}>{issueVehicle.registration_number}</Text>
                <Text style={styles.modalVehicleModel}>{issueVehicle.model}</Text>
              </View>
              <View style={styles.modalRedBadge}>
                <View style={styles.modalRedDot} />
                <Text style={styles.modalRedText}>ISSUE</Text>
              </View>
            </View>

            <View style={styles.modalIssueBanner}>
              <Text style={styles.modalIssueLabel}>🔴  REPORTED ISSUE</Text>
              <Text style={styles.modalIssueText}>{issue}</Text>
            </View>

            <View style={styles.modalDetailRow}>
              <View style={styles.modalDetailItem}>
                <Text style={styles.modalDetailLabel}>MAKE</Text>
                <Text style={styles.modalDetailValue} numberOfLines={1}>
                  {issueVehicle.make || 'N/A'}
                </Text>
              </View>
              <View style={styles.modalDetailDivider} />
              <View style={styles.modalDetailItem}>
                <Text style={styles.modalDetailLabel}>DRIVER</Text>
                <Text style={styles.modalDetailValue} numberOfLines={1}>
                  {issueVehicle.driver_name || 'Unassigned'}
                </Text>
              </View>
            </View>

            <TouchableOpacity style={styles.modalAckBtn} onPress={this.closeIssueModal}>
              <Text style={styles.modalAckBtnText}>Acknowledge Issue</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.modalDismissBtn} onPress={this.closeIssueModal}>
              <Text style={styles.modalDismissBtnText}>Dismiss</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>
    );
  };

  // ─── Render: Android Date Picker ──────────────────────────────────────────────

  renderAndroidPicker = () => {
    const { androidPickerFor, androidPickerDate } = this.state;
    if (Platform.OS !== 'android' || !androidPickerFor) return null;

    return (
      <DateTimePicker
        value={androidPickerDate}
        mode="date"
        display="default"
        onChange={this.onDateChange}
        maximumDate={new Date()}
      />
    );
  };

  // ─── Render: iOS Date Picker Modals ──────────────────────────────────────────

  renderIOSPicker = (field) => {
    const visible = field === 'from' ? this.state.showFromPicker : this.state.showToPicker;
    if (!visible) return null;

    const currentDate =
      field === 'from'
        ? this.state.fromDate || new Date()
        : this.state.toDate || new Date();

    return (
      <Modal transparent animationType="slide" visible={visible}>
        <View style={styles.iosPickerOverlay}>
          <View style={styles.iosPickerBox}>
            <View style={styles.iosPickerHeader}>
              <Text style={styles.iosPickerTitle}>
                Select {field === 'from' ? 'From' : 'To'} Date
              </Text>
              <TouchableOpacity
                onPress={() =>
                  this.setState({ showFromPicker: false, showToPicker: false })
                }
              >
                <Text style={styles.iosPickerDone}>Done</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={currentDate}
              mode="date"
              display="spinner"
              onChange={this.onDateChange}
              maximumDate={new Date()}
              textColor="#FFFFFF"
              style={{ backgroundColor: '#0F1825' }}
            />
          </View>
        </View>
      </Modal>
    );
  };

  // ─── Render: Filter Bar ───────────────────────────────────────────────────────

  renderFilterBar = () => {
    const { searchQuery, fromDate, toDate } = this.state;
    const hasDateFilter = fromDate || toDate;

    return (
      <View style={styles.filterBar}>

        <View style={styles.searchInputWrap}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by make, model or reg no..."
            placeholderTextColor="#4A5568"
            value={searchQuery}
            onChangeText={(text) => this.setState({ searchQuery: text })}
            autoCorrect={false}
            autoCapitalize="characters"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => this.setState({ searchQuery: '' })}>
              <Text style={styles.clearBtn}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.dateRangeRow}>

          <TouchableOpacity
            style={[styles.dateField, fromDate && styles.dateFieldActive]}
            onPress={() => this.openPicker('from')}
            activeOpacity={0.8}
          >
            <Text style={styles.dateFieldIcon}>📅</Text>
            <View style={styles.dateFieldText}>
              <Text style={styles.dateFieldLabel}>FROM</Text>
              <Text style={[styles.dateFieldValue, !fromDate && styles.dateFieldPlaceholder]}>
                {fromDate ? formatDate(fromDate) : 'Start date'}
              </Text>
            </View>
            {fromDate && (
              <TouchableOpacity
                onPress={() => this.setState({ fromDate: null })}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.dateFieldClear}>✕</Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>

          <View style={styles.dateRangeSeparator}>
            <Text style={styles.dateRangeSeparatorText}>→</Text>
          </View>

          <TouchableOpacity
            style={[styles.dateField, toDate && styles.dateFieldActive]}
            onPress={() => this.openPicker('to')}
            activeOpacity={0.8}
          >
            <Text style={styles.dateFieldIcon}>📅</Text>
            <View style={styles.dateFieldText}>
              <Text style={styles.dateFieldLabel}>TO</Text>
              <Text style={[styles.dateFieldValue, !toDate && styles.dateFieldPlaceholder]}>
                {toDate ? formatDate(toDate) : 'End date'}
              </Text>
            </View>
            {toDate && (
              <TouchableOpacity
                onPress={() => this.setState({ toDate: null })}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.dateFieldClear}>✕</Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>

          {hasDateFilter && (
            <TouchableOpacity style={styles.clearAllBtn} onPress={this.clearDateRange}>
              <Text style={styles.clearAllText}>Clear</Text>
            </TouchableOpacity>
          )}

        </View>

        {hasDateFilter && (
          <View style={styles.activeFilterBadge}>
            <Text style={styles.activeFilterText}>
              📆 Filtering:{' '}
              {fromDate ? formatDate(fromDate) : 'Any'} → {toDate ? formatDate(toDate) : 'Any'}
            </Text>
          </View>
        )}

      </View>
    );
  };

  // ─── Render: Vehicle List ─────────────────────────────────────────────────────

  renderVehicleList = () => {
    const { vehiclesLoading } = this.state;
    const filtered = this.getFilteredVehicles();

    if (vehiclesLoading) {
      return (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color="#D4AF37" />
          <Text style={styles.loaderText}>Fetching vehicles...</Text>
        </View>
      );
    }

    if (filtered.length === 0) {
      return (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyIcon}>🚫</Text>
          <Text style={styles.emptyText}>No vehicles found</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={this.fetchAllVehicles}>
            <Text style={styles.retryText}>🔄 Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <Animated.View style={{ opacity: this.fadeAnim }}>
        <View style={styles.countRow}>
          <Text style={styles.countText}>
            {filtered.length} vehicle{filtered.length !== 1 ? 's' : ''} found
          </Text>
        </View>

        {filtered.map((vehicle, index) => {
          const status  = getVehicleStatus(index);
          const isIssue = status === 'issue';
          const dotColor = isIssue ? '#EF4444' : '#4ADE80';
          const badgeBg  = isIssue ? 'rgba(239,68,68,0.12)'  : 'rgba(74,222,128,0.12)';
          const badgeBdr = isIssue ? 'rgba(239,68,68,0.3)'   : 'rgba(74,222,128,0.3)';
          const badgeTxt = isIssue ? '#EF4444' : '#4ADE80';

          return (
            <TouchableOpacity
              key={vehicle._id || String(index)}
              style={[styles.listCard, isIssue && styles.listCardIssue]}
              onPress={() => this.handleCardPress(vehicle, status)}
              activeOpacity={isIssue ? 0.75 : 0.95}
            >
              <View style={[styles.listIconWrap, { backgroundColor: isIssue ? '#3D1A1A' : '#162A40' }]}>
                <Text style={styles.listIconText}>🚙</Text>
              </View>

              <View style={styles.listInfo}>
                <View style={styles.listTopRow}>
                  <Text style={styles.listReg} numberOfLines={1}>
                    {vehicle.registration_number}
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: badgeBg, borderColor: badgeBdr }]}>
                    <View style={[styles.statusDot, { backgroundColor: dotColor }]} />
                    <Text style={[styles.statusText, { color: badgeTxt }]}>
                      {isIssue ? 'ISSUE' : 'ACTIVE'}
                    </Text>
                  </View>
                </View>

                <View style={styles.listMetaRow}>
                  {vehicle.make ? (
                    <View style={styles.metaChip}>
                      <Text style={styles.metaChipLabel}>MAKE</Text>
                      <Text style={styles.metaChipValue}>{vehicle.make}</Text>
                    </View>
                  ) : null}
                  <View style={styles.metaChip}>
                    <Text style={styles.metaChipLabel}>MODEL</Text>
                    <Text style={styles.metaChipValue}>{vehicle.model || 'N/A'}</Text>
                  </View>
                </View>

                <View style={styles.listDriverRow}>
                  <Text style={styles.listDriverIcon}>
                    {vehicle.driver_name ? '👨‍✈️' : '👤'}
                  </Text>
                  <Text style={[styles.listDriver, !vehicle.driver_name && styles.listDriverEmpty]}>
                    {vehicle.driver_name || 'No driver assigned'}
                  </Text>
                  {isIssue && (
                    <Text style={styles.tapHintText}>Tap →</Text>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </Animated.View>
    );
  };

  // ─── Main Render ─────────────────────────────────────────────────────────────

  render() {
    const { navigation } = this.props;

    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <StatusBar barStyle="light-content" backgroundColor="#0A1120" />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Text style={styles.backArrow}>‹</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerLabel}>EXECUTIVE SALES SUITE</Text>
            <Text style={styles.headerTitle}>Client Vehicles</Text>
          </View>
          {/* Spacer to keep title centred */}
          <View style={{ width: 44 }} />
        </View>

        {/* Filter Bar */}
        {this.renderFilterBar()}

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.listSection}>
            {this.renderVehicleList()}
          </View>
        </ScrollView>

        {/* Issue Modal */}
        {this.renderIssueModal()}

        {/* Date Pickers */}
        {Platform.OS === 'ios' && this.renderIOSPicker('from')}
        {Platform.OS === 'ios' && this.renderIOSPicker('to')}
        {Platform.OS === 'android' && this.renderAndroidPicker()}

      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#0A1120' },
  scrollContent: { paddingBottom: 48 },

  // ── Header ──
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: '#1A2332',
  },
  backButton: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: '#1A2332', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#D4AF37',
  },
  backArrow:    { fontSize: 30, color: '#D4AF37', lineHeight: 36 },
  headerCenter: { alignItems: 'center' },
  headerLabel:  { fontSize: 11, fontWeight: '600', color: '#8B7355', letterSpacing: 2 },
  headerTitle:  { fontSize: 18, fontWeight: '700', color: '#FFFFFF', marginTop: 2 },

  // ── Filter Bar ──
  filterBar: {
    backgroundColor: '#0F1825',
    borderBottomWidth: 1, borderBottomColor: '#1A2332',
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12,
    gap: 10,
  },
  searchInputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0A1120',
    borderRadius: 12, borderWidth: 1, borderColor: '#2D3748',
    paddingHorizontal: 14, paddingVertical: 10,
  },
  searchIcon:  { fontSize: 16, marginRight: 10 },
  searchInput: { flex: 1, fontSize: 14, color: '#FFFFFF', paddingVertical: 0 },
  clearBtn:    { fontSize: 14, color: '#4A5568', paddingLeft: 8, fontWeight: '700' },

  dateRangeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dateField: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0A1120',
    borderRadius: 12, borderWidth: 1, borderColor: '#2D3748',
    paddingHorizontal: 12, paddingVertical: 10, gap: 8,
  },
  dateFieldActive: {
    borderColor: '#D4AF37',
    backgroundColor: 'rgba(212,175,55,0.06)',
  },
  dateFieldIcon:        { fontSize: 16 },
  dateFieldText:        { flex: 1 },
  dateFieldLabel:       { fontSize: 9, fontWeight: '700', color: '#4A5568', letterSpacing: 1, marginBottom: 2 },
  dateFieldValue:       { fontSize: 12, fontWeight: '600', color: '#FFFFFF' },
  dateFieldPlaceholder: { color: '#4A5568' },
  dateFieldClear:       { fontSize: 12, color: '#4A5568', fontWeight: '700', paddingLeft: 4 },

  dateRangeSeparator:     { alignItems: 'center', justifyContent: 'center' },
  dateRangeSeparatorText: { fontSize: 16, color: '#4A5568', fontWeight: '700' },

  clearAllBtn: {
    paddingHorizontal: 10, paddingVertical: 8,
    borderRadius: 10, borderWidth: 1, borderColor: '#2D3748',
    backgroundColor: '#0A1120',
  },
  clearAllText: { fontSize: 11, fontWeight: '700', color: '#8A92A6' },

  activeFilterBadge: {
    backgroundColor: 'rgba(212,175,55,0.08)',
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)',
  },
  activeFilterText: { fontSize: 11, color: '#D4AF37', fontWeight: '600' },

  // ── List ──
  listSection: { paddingHorizontal: 20, marginTop: 16 },
  countRow:    { marginBottom: 12 },
  countText:   { fontSize: 11, fontWeight: '700', color: '#4A5568', letterSpacing: 1.2 },

  listCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0F1825',
    borderRadius: 18, borderWidth: 1, borderColor: '#2D3748',
    padding: 14, marginBottom: 10,
  },
  listCardIssue: { borderColor: '#3D1A1A' },
  listIconWrap: {
    width: 52, height: 52, borderRadius: 14,
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  listIconText: { fontSize: 24 },
  listInfo:     { flex: 1 },
  listTopRow:   {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 6,
  },
  listReg: { fontSize: 15, fontWeight: '800', color: '#FFFFFF', flex: 1, marginRight: 8 },

  listMetaRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  metaChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#1A2332', borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  metaChipLabel: { fontSize: 9, fontWeight: '700', color: '#4A5568', letterSpacing: 0.6 },
  metaChipValue: { fontSize: 11, fontWeight: '600', color: '#CBD5E0' },

  listDriverRow:   { flexDirection: 'row', alignItems: 'center', gap: 5 },
  listDriverIcon:  { fontSize: 11 },
  listDriver:      { fontSize: 11, color: '#8A92A6', flex: 1 },
  listDriverEmpty: { color: '#4A5568' },
  tapHintText:     { fontSize: 10, color: '#EF4444', fontWeight: '700' },

  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 7, paddingVertical: 3,
    borderRadius: 20, borderWidth: 1,
  },
  statusDot:  { width: 5, height: 5, borderRadius: 3 },
  statusText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },

  // ── Loading / Empty ──
  loaderWrap: { alignItems: 'center', paddingVertical: 50, gap: 14 },
  loaderText: { fontSize: 14, color: '#8A92A6' },
  emptyWrap: {
    alignItems: 'center', paddingVertical: 44,
    backgroundColor: '#0F1825', borderRadius: 20,
    borderWidth: 1, borderColor: '#2D3748', gap: 10,
  },
  emptyIcon: { fontSize: 36 },
  emptyText: { fontSize: 15, color: '#8A92A6' },
  retryBtn: {
    marginTop: 8, paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 8, borderWidth: 1, borderColor: '#D4AF37',
  },
  retryText: { fontSize: 13, fontWeight: '600', color: '#D4AF37' },

  // ── Issue Modal ──
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24,
  },
  modalBox: {
    width: '100%', backgroundColor: '#0F1825',
    borderRadius: 24, padding: 24,
    borderWidth: 1, borderColor: '#2D3748',
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 12,
  },
  modalAlertIcon: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)',
    justifyContent: 'center', alignItems: 'center',
  },
  modalAlertIconText: { fontSize: 24 },
  modalCloseBtn: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: '#1A2332', borderWidth: 1, borderColor: '#2D3748',
    justifyContent: 'center', alignItems: 'center',
  },
  modalCloseBtnText: { fontSize: 14, color: '#8A92A6', fontWeight: '700' },
  modalTitle:    { fontSize: 20, fontWeight: '800', color: '#FFFFFF', marginBottom: 4 },
  modalSubtitle: { fontSize: 13, color: '#8A92A6', marginBottom: 20 },

  modalVehicleRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0A1120', borderRadius: 14,
    padding: 12, marginBottom: 16, gap: 12,
    borderWidth: 1, borderColor: '#2D3748',
  },
  modalVehicleIcon: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: '#3D1A1A', justifyContent: 'center', alignItems: 'center',
  },
  modalVehicleReg:   { fontSize: 15, fontWeight: '700', color: '#FFFFFF', marginBottom: 2 },
  modalVehicleModel: { fontSize: 12, color: '#8A92A6' },
  modalRedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(239,68,68,0.12)',
    paddingHorizontal: 7, paddingVertical: 3,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)',
  },
  modalRedDot:  { width: 5, height: 5, borderRadius: 3, backgroundColor: '#EF4444' },
  modalRedText: { fontSize: 9, fontWeight: '800', color: '#EF4444', letterSpacing: 0.8 },

  modalIssueBanner: {
    backgroundColor: 'rgba(239,68,68,0.08)',
    borderRadius: 12, padding: 14, marginBottom: 16,
    borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)',
  },
  modalIssueLabel: { fontSize: 10, fontWeight: '700', color: '#EF4444', letterSpacing: 0.8, marginBottom: 6 },
  modalIssueText:  { fontSize: 14, color: '#FFFFFF', lineHeight: 22 },

  modalDetailRow: {
    flexDirection: 'row', backgroundColor: '#0A1120',
    borderRadius: 12, padding: 14, marginBottom: 20,
    borderWidth: 1, borderColor: '#2D3748',
  },
  modalDetailItem:    { flex: 1, alignItems: 'center' },
  modalDetailDivider: { width: 1, backgroundColor: '#2D3748', marginHorizontal: 12 },
  modalDetailLabel:   { fontSize: 10, fontWeight: '700', color: '#4A5568', letterSpacing: 0.8, marginBottom: 4 },
  modalDetailValue:   { fontSize: 13, fontWeight: '600', color: '#FFFFFF' },

  modalAckBtn: {
    backgroundColor: '#EF4444', borderRadius: 12,
    paddingVertical: 14, alignItems: 'center', marginBottom: 10,
  },
  modalAckBtnText:     { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  modalDismissBtn:     { alignItems: 'center', paddingVertical: 8 },
  modalDismissBtnText: { fontSize: 14, color: '#8A92A6', fontWeight: '600' },

  // ── iOS Date Picker Modal ──
  iosPickerOverlay: {
    flex: 1, justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  iosPickerBox: {
    backgroundColor: '#0F1825',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    borderTopWidth: 1, borderColor: '#2D3748',
    paddingBottom: 24,
  },
  iosPickerHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: '#2D3748',
  },
  iosPickerTitle: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  iosPickerDone:  { fontSize: 15, fontWeight: '700', color: '#D4AF37' },
});

export default ClientVehiclesScreen;