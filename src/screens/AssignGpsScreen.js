import React, { Component } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Modal,
  FlatList,
  Animated,
  ActivityIndicator,
  Alert,
  TextInput,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import ApiService from '../api/ApiService';

const DROPDOWN_ITEM_HEIGHT = 68;
const DROPDOWN_MAX_ITEMS   = 3.5;
const SCREEN_WIDTH         = Dimensions.get('window').width;

class AssignGpsScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeTab: 'add',
      clients:          [],
      vehicles:         [],
      assignments:      [],
      selectedClient:   null,
      selectedVehicle:  null,
      installationNotes: '',
      attachments:       [],
      openDropdown:     null,
      clientFieldY:     0,
      vehicleFieldY:    0,
      fieldX:           0,
      fieldWidth:       0,
      clientsLoading:   false,
      vehiclesLoading:  false,
      submitting:       false,
      editingIndex:     null,
    };

    this.scaleAnim  = new Animated.Value(0);
    this.clientRef  = React.createRef();
    this.vehicleRef = React.createRef();
  }

  componentDidMount() {
    this.fetchClients();
    this.fetchVehicles();
  }

  // ─── API ─────────────────────────────────────────────────────────────────────

  fetchClients = async () => {
    this.setState({ clientsLoading: true });
    try {
      const response = await ApiService.getAllClients();
      if (response.success) {
        this.setState({ clients: Array.isArray(response.data) ? response.data : [] });
      } else {
        Alert.alert('Error', response.message || 'Failed to load clients.');
      }
    } catch {
      Alert.alert('Error', 'Failed to load clients.');
    } finally {
      this.setState({ clientsLoading: false });
    }
  };

  fetchVehicles = async () => {
    this.setState({ vehiclesLoading: true });
    try {
      const response = await ApiService.getAllVehicles();
      if (response.success) {
        this.setState({ vehicles: Array.isArray(response.data) ? response.data : [] });
      } else {
        Alert.alert('Error', response.message || 'Failed to load vehicles.');
      }
    } catch {
      Alert.alert('Error', 'Failed to load vehicles.');
    } finally {
      this.setState({ vehiclesLoading: false });
    }
  };

  // ─── Dropdown ────────────────────────────────────────────────────────────────

  openDropdownMenu = (type) => {
    const ref = type === 'client' ? this.clientRef : this.vehicleRef;
    ref.current.measureInWindow((x, y, width, height) => {
      const key = type === 'client' ? 'clientFieldY' : 'vehicleFieldY';
      this.setState(
        { openDropdown: type, [key]: y + height, fieldX: x, fieldWidth: width },
        () => {
          this.scaleAnim.setValue(0);
          Animated.spring(this.scaleAnim, {
            toValue: 1, useNativeDriver: true, bounciness: 4,
          }).start();
        },
      );
    });
  };

  closeDropdown = () => {
    Animated.timing(this.scaleAnim, {
      toValue: 0, duration: 150, useNativeDriver: true,
    }).start(() => this.setState({ openDropdown: null }));
  };

  toggleDropdown = (type) => {
    this.state.openDropdown === type
      ? this.closeDropdown()
      : this.openDropdownMenu(type);
  };

  selectClient = (item) => {
    this.setState({ selectedClient: item });
    this.closeDropdown();
  };

  selectVehicle = (item) => {
    this.setState({ selectedVehicle: item });
    this.closeDropdown();
  };

  // ─── Attachment ───────────────────────────────────────────────────────────────

  handleAttachment = () => {
    Alert.alert('Add Attachment', 'Choose source', [
      {
        text: 'Camera',
        onPress: () =>
          launchCamera({ mediaType: 'photo', quality: 0.7 }, (response) => {
            if (!response.didCancel && response.assets) {
              this.setState(prev => ({
                attachments: [...prev.attachments, response.assets[0]],
              }));
            }
          }),
      },
      {
        text: 'Gallery',
        onPress: () =>
          launchImageLibrary({ mediaType: 'photo', quality: 0.7, selectionLimit: 3 }, (response) => {
            if (!response.didCancel && response.assets) {
              this.setState(prev => ({
                attachments: [...prev.attachments, ...response.assets],
              }));
            }
          }),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  removeAttachment = (index) => {
    this.setState(prev => ({
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  // ─── Submit ───────────────────────────────────────────────────────────────────

  handleSubmit = () => {
    const { selectedClient, selectedVehicle, installationNotes, attachments, editingIndex, assignments } = this.state;

    if (!selectedClient) { Alert.alert('Required', 'Please select a client.'); return; }
    if (!selectedVehicle) { Alert.alert('Required', 'Please select a vehicle.'); return; }

    this.setState({ submitting: true });

    setTimeout(() => {
      const record = {
        client: selectedClient,
        vehicle: selectedVehicle,
        installationNotes,
        attachments,
        date: new Date().toLocaleDateString(),
      };

      if (editingIndex !== null) {
        const updated = [...assignments];
        updated[editingIndex] = record;
        this.setState({ assignments: updated, editingIndex: null, submitting: false, activeTab: 'view' });
      } else {
        this.setState(prev => ({
          assignments: [...prev.assignments, record],
          submitting: false,
          activeTab: 'view',
        }));
      }

      this.resetForm();
      Alert.alert('Success', editingIndex !== null ? 'Assignment updated!' : 'GPS assigned successfully!');
    }, 800);
  };

  resetForm = () => {
    this.setState({
      selectedClient:    null,
      selectedVehicle:   null,
      installationNotes: '',
      attachments:       [],
    });
  };

  handleEdit = (index) => {
    const record = this.state.assignments[index];
    this.setState({
      selectedClient:    record.client,
      selectedVehicle:   record.vehicle,
      installationNotes: record.installationNotes,
      attachments:       record.attachments,
      editingIndex:      index,
      activeTab:         'add',
    });
  };

  // ─── Render: Dropdown Modal ───────────────────────────────────────────────────

  renderDropdownModal = () => {
    const {
      openDropdown, clientFieldY, vehicleFieldY,
      fieldX, fieldWidth, clients, vehicles,
      selectedClient, selectedVehicle, clientsLoading, vehiclesLoading,
    } = this.state;

    if (!openDropdown) return null;

    const isClient = openDropdown === 'client';
    const data     = isClient ? clients : vehicles;
    const loading  = isClient ? clientsLoading : vehiclesLoading;
    const topY     = isClient ? clientFieldY : vehicleFieldY;
    const selected = isClient ? selectedClient : selectedVehicle;
    const onSelect = isClient ? this.selectClient : this.selectVehicle;
    const onRetry  = isClient ? this.fetchClients : this.fetchVehicles;

    return (
      <Modal visible transparent animationType="none" onRequestClose={this.closeDropdown}>
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={this.closeDropdown} />
        <Animated.View
          style={[
            styles.inlineDropdown,
            {
              top:       topY + 6,
              left:      fieldX,
              width:     fieldWidth,
              maxHeight: DROPDOWN_ITEM_HEIGHT * DROPDOWN_MAX_ITEMS,
              transform: [{ scaleY: this.scaleAnim }, { scaleX: this.scaleAnim }],
              opacity:   this.scaleAnim,
            },
          ]}
        >
          {loading ? (
            <View style={styles.dropdownLoader}>
              <ActivityIndicator size="small" color="#D4AF37" />
              <Text style={styles.dropdownLoaderText}>Loading...</Text>
            </View>
          ) : data.length === 0 ? (
            <View style={styles.dropdownEmpty}>
              <Text style={styles.dropdownEmptyIcon}>⚠️</Text>
              <Text style={styles.dropdownEmptyText}>No data found</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
                <Text style={styles.retryText}>🔄 Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={data}
              keyExtractor={(item, i) => item._id || String(i)}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item, index }) => {
                const isSelected = selected?._id === item._id;
                const label = isClient ? item.entityName : item.registration_number;
                const sub   = isClient ? `${item.clientContactName} • ${item.mobileNumber}` : item.model || '';
                return (
                  <TouchableOpacity
                    style={[
                      styles.dropdownItem,
                      isSelected && styles.dropdownItemActive,
                      index !== data.length - 1 && styles.dropdownItemBorder,
                    ]}
                    onPress={() => onSelect(item)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.dropdownAvatar}>
                      <Text style={styles.dropdownAvatarIcon}>{isClient ? '👤' : '🚗'}</Text>
                    </View>
                    <View style={styles.dropdownItemInfo}>
                      <Text style={styles.dropdownItemName} numberOfLines={1}>{label}</Text>
                      <Text style={styles.dropdownItemSub}  numberOfLines={1}>{sub}</Text>
                    </View>
                    {isSelected && <Text style={styles.checkIcon}>✔️</Text>}
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </Animated.View>
      </Modal>
    );
  };

  // ─── Render: Add Tab ─────────────────────────────────────────────────────────

  renderAddTab = () => {
    const {
      selectedClient, selectedVehicle, openDropdown,
      installationNotes, attachments, submitting,
      clientsLoading, vehiclesLoading, editingIndex,
    } = this.state;

    return (
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEnabled={!openDropdown}
      >
        <View style={styles.formCard}>
          <Text style={styles.formSectionLabel}>
            {editingIndex !== null ? 'EDIT ASSIGNMENT' : 'NEW ASSIGNMENT'}
          </Text>

          {/* Select Client */}
          <Text style={styles.inputLabel}>Select Client</Text>
          <TouchableOpacity
            ref={this.clientRef}
            style={[
              styles.dropdownField,
              selectedClient && styles.dropdownFieldActive,
              openDropdown === 'client' && styles.dropdownFieldOpen,
            ]}
            onPress={() => this.toggleDropdown('client')}
            activeOpacity={0.8}
          >
            {clientsLoading && !selectedClient ? (
              <View style={styles.placeholderRow}>
                <ActivityIndicator size="small" color="#4A5568" />
                <Text style={styles.placeholderText}>Loading clients...</Text>
              </View>
            ) : selectedClient ? (
              <View style={styles.selectedRow}>
                <View style={styles.selectedAvatar}>
                  <Text style={styles.selectedAvatarIcon}>👤</Text>
                </View>
                <View style={styles.selectedInfo}>
                  <Text style={styles.selectedName}>{selectedClient.entityName}</Text>
                  <Text style={styles.selectedSub}>
                    {selectedClient.clientContactName} • {selectedClient.mobileNumber}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.placeholderRow}>
                <Text style={styles.placeholderIcon}>🔍</Text>
                <Text style={styles.placeholderText}>Choose a client...</Text>
              </View>
            )}
            <Text style={[styles.chevron, openDropdown === 'client' && styles.chevronUp]}>›</Text>
          </TouchableOpacity>

          {openDropdown === 'client' && (
            <View style={{ height: DROPDOWN_ITEM_HEIGHT * Math.min(this.state.clients.length || 1, DROPDOWN_MAX_ITEMS) + 12 }} />
          )}

          {/* Select Vehicle */}
          <Text style={[styles.inputLabel, { marginTop: 20 }]}>Select Vehicle</Text>
          <TouchableOpacity
            ref={this.vehicleRef}
            style={[
              styles.dropdownField,
              selectedVehicle && styles.dropdownFieldActive,
              openDropdown === 'vehicle' && styles.dropdownFieldOpen,
            ]}
            onPress={() => this.toggleDropdown('vehicle')}
            activeOpacity={0.8}
          >
            {vehiclesLoading && !selectedVehicle ? (
              <View style={styles.placeholderRow}>
                <ActivityIndicator size="small" color="#4A5568" />
                <Text style={styles.placeholderText}>Loading vehicles...</Text>
              </View>
            ) : selectedVehicle ? (
              <View style={styles.selectedRow}>
                <View style={[styles.selectedAvatar, { backgroundColor: '#4A90E2' }]}>
                  <Text style={styles.selectedAvatarIcon}>🚗</Text>
                </View>
                <View style={styles.selectedInfo}>
                  <Text style={styles.selectedName}>{selectedVehicle.registration_number}</Text>
                  <Text style={styles.selectedSub}>{selectedVehicle.model}</Text>
                </View>
              </View>
            ) : (
              <View style={styles.placeholderRow}>
                <Text style={styles.placeholderIcon}>🚗</Text>
                <Text style={styles.placeholderText}>Choose a vehicle...</Text>
              </View>
            )}
            <Text style={[styles.chevron, openDropdown === 'vehicle' && styles.chevronUp]}>›</Text>
          </TouchableOpacity>

          {openDropdown === 'vehicle' && (
            <View style={{ height: DROPDOWN_ITEM_HEIGHT * Math.min(this.state.vehicles.length || 1, DROPDOWN_MAX_ITEMS) + 12 }} />
          )}

          {/* Installation Notes */}
          <Text style={[styles.inputLabel, { marginTop: 20 }]}>Installation Notes</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Enter installation notes..."
            placeholderTextColor="#4A5568"
            value={installationNotes}
            onChangeText={(text) => this.setState({ installationNotes: text })}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          {/* Attachments */}
          <Text style={[styles.inputLabel, { marginTop: 20 }]}>Attachments</Text>
          <TouchableOpacity style={styles.attachBtn} onPress={this.handleAttachment}>
            <Text style={styles.attachBtnIcon}>📎</Text>
            <Text style={styles.attachBtnText}>Attach Photo</Text>
            <Text style={styles.attachBtnSub}>Camera or Gallery</Text>
          </TouchableOpacity>

          {attachments.length > 0 && (
            <View style={styles.attachPreviewRow}>
              {attachments.map((file, index) => (
                <View key={index} style={styles.attachPreviewWrap}>
                  <Image source={{ uri: file.uri }} style={styles.attachPreview} />
                  <TouchableOpacity style={styles.attachRemove} onPress={() => this.removeAttachment(index)}>
                    <Text style={styles.attachRemoveText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
            onPress={this.handleSubmit}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#0A1120" />
            ) : (
              <>
                <Text style={styles.submitBtnIcon}>📡</Text>
                <Text style={styles.submitBtnText}>
                  {editingIndex !== null ? 'Update Assignment' : 'Assign GPS'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          {editingIndex !== null && (
            <TouchableOpacity
              style={styles.cancelEditBtn}
              onPress={() => { this.resetForm(); this.setState({ editingIndex: null }); }}
            >
              <Text style={styles.cancelEditText}>Cancel Edit</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    );
  };

  // ─── Render: View Tab ─────────────────────────────────────────────────────────

  renderViewTab = () => {
    const { assignments } = this.state;

    if (assignments.length === 0) {
      return (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyTitle}>No Assignments Yet</Text>
          <Text style={styles.emptySubtitle}>Assigned GPS records will appear here</Text>
          <TouchableOpacity
            style={styles.emptyAddBtn}
            onPress={() => this.setState({ activeTab: 'add' })}
          >
            <Text style={styles.emptyAddBtnText}>+ Add Assignment</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {assignments.map((record, index) => (
          <View key={index} style={styles.recordCard}>

            <View style={styles.recordCardHeader}>
              <View style={styles.recordCardHeaderLeft}>
                <View style={styles.recordCardIconWrap}>
                  <Text style={styles.recordCardIcon}>📡</Text>
                </View>
                <View>
                  <Text style={styles.recordCardTitle}>Assignment #{index + 1}</Text>
                  <Text style={styles.recordCardDate}>{record.date}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.editBtn} onPress={() => this.handleEdit(index)}>
                <Text style={styles.editBtnIcon}>✏️</Text>
                <Text style={styles.editBtnText}>Edit</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.recordDivider} />

            <View style={styles.recordRow}>
              <View style={styles.recordRowIcon}>
                <Text>👤</Text>
              </View>
              <View style={styles.recordRowInfo}>
                <Text style={styles.recordRowLabel}>CLIENT</Text>
                <Text style={styles.recordRowValue}>{record.client?.entityName || 'N/A'}</Text>
                <Text style={styles.recordRowSub}>
                  {record.client?.clientContactName} • {record.client?.mobileNumber}
                </Text>
              </View>
            </View>

            <View style={styles.recordRow}>
              <View style={[styles.recordRowIcon, { backgroundColor: '#4A90E2' }]}>
                <Text>🚗</Text>
              </View>
              <View style={styles.recordRowInfo}>
                <Text style={styles.recordRowLabel}>VEHICLE</Text>
                <Text style={styles.recordRowValue}>{record.vehicle?.registration_number || 'N/A'}</Text>
                <Text style={styles.recordRowSub}>{record.vehicle?.model}</Text>
              </View>
            </View>

            {record.installationNotes ? (
              <View style={styles.recordNotes}>
                <Text style={styles.recordNotesLabel}>📝 INSTALLATION NOTES</Text>
                <Text style={styles.recordNotesText}>{record.installationNotes}</Text>
              </View>
            ) : null}

            {record.attachments?.length > 0 && (
              <View style={styles.recordAttachments}>
                <Text style={styles.recordNotesLabel}>📎 ATTACHMENTS</Text>
                <View style={styles.attachPreviewRow}>
                  {record.attachments.map((file, i) => (
                    <Image key={i} source={{ uri: file.uri }} style={styles.attachPreview} />
                  ))}
                </View>
              </View>
            )}

          </View>
        ))}
      </ScrollView>
    );
  };

  // ─── Main Render ─────────────────────────────────────────────────────────────

  render() {
    const { navigation } = this.props;
    const { activeTab, openDropdown, assignments } = this.state;

    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0A1120" />

        {/* ── Header ── */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backArrow}>‹</Text>
          </TouchableOpacity>

          <View style={styles.topBarCenter}>
            <Text style={styles.topBarTitle}>Assign GPS</Text>
          </View>

          <View style={styles.topBarSpacer} />
        </View>

        {/* ── Tabs ── */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'add' && styles.tabActive]}
            onPress={() => this.setState({ activeTab: 'add' })}
          >
            <Text style={[styles.tabText, activeTab === 'add' && styles.tabTextActive]}>
              ➕  Add
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'view' && styles.tabActive]}
            onPress={() => this.setState({ activeTab: 'view' })}
          >
            <Text style={[styles.tabText, activeTab === 'view' && styles.tabTextActive]}>
              📋  View  {assignments.length > 0 ? `(${assignments.length})` : ''}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── Tab Content ── */}
        {activeTab === 'add' ? this.renderAddTab() : this.renderViewTab()}

        {/* ── Dropdown Modal ── */}
        {this.renderDropdownModal()}

      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#0A1120' },
  scrollContent: { padding: 20, paddingBottom: 48 },

  // ── Top Bar ──────────────────────────────────────────────────────────────────
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: '#1A2332',
  },
  backButton: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#1A2332', borderWidth: 1, borderColor: '#D4AF37',
    justifyContent: 'center', alignItems: 'center',
  },
  backArrow:    { fontSize: 26, color: '#D4AF37', lineHeight: 30 },
  topBarCenter: { alignItems: 'center' },
  topBarLabel:  { fontSize: 11, fontWeight: '600', color: '#8B7355', letterSpacing: 2 },
  topBarTitle:  { fontSize: 18, fontWeight: '700', color: '#FFFFFF', marginTop: 2 },
  topBarSpacer: { width: 36 },

  // ── Tabs ─────────────────────────────────────────────────────────────────────
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 20, marginTop: 16, marginBottom: 8,
    backgroundColor: '#0F1825',
    borderRadius: 14, padding: 4,
    borderWidth: 1, borderColor: '#2D3748',
  },
  tab:           { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  tabActive:     { backgroundColor: '#D4AF37' },
  tabText:       { fontSize: 14, fontWeight: '600', color: '#8A92A6' },
  tabTextActive: { color: '#0A1120' },

  // ── Form Card ─────────────────────────────────────────────────────────────────
  formCard: {
    backgroundColor: '#0F1825', borderRadius: 24, padding: 24,
    borderWidth: 1, borderColor: '#2D3748',
  },
  formSectionLabel: {
    fontSize: 11, fontWeight: '700', color: '#4A5568',
    letterSpacing: 1.2, marginBottom: 20,
  },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#CBD5E0', marginBottom: 8, marginLeft: 2 },

  // ── Dropdown Field ────────────────────────────────────────────────────────────
  dropdownField: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0A1120', borderRadius: 16,
    borderWidth: 1.5, borderColor: '#2D3748',
    paddingHorizontal: 16, paddingVertical: 14, minHeight: 60,
  },
  dropdownFieldActive: { borderColor: '#D4AF37', backgroundColor: '#0F1825' },
  dropdownFieldOpen:   { borderColor: '#D4AF37', borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  placeholderRow:      { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  placeholderIcon:     { fontSize: 18 },
  placeholderText:     { fontSize: 15, color: '#4A5568', flex: 1 },
  selectedRow:         { flex: 1, flexDirection: 'row', alignItems: 'center' },
  selectedAvatar: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: '#D4AF37',
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  selectedAvatarIcon: { fontSize: 18 },
  selectedInfo:       { flex: 1 },
  selectedName:       { fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
  selectedSub:        { fontSize: 12, color: '#8A92A6', marginTop: 2 },
  chevron:   { fontSize: 24, color: '#4A5568', transform: [{ rotate: '90deg' }] },
  chevronUp: { color: '#D4AF37', transform: [{ rotate: '-90deg' }] },

  // ── Inline Dropdown ───────────────────────────────────────────────────────────
  inlineDropdown: {
    position: 'absolute', backgroundColor: '#0F1825',
    borderRadius: 16, borderTopLeftRadius: 0, borderTopRightRadius: 0,
    borderWidth: 1.5, borderTopWidth: 0, borderColor: '#D4AF37',
    overflow: 'hidden', elevation: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45, shadowRadius: 16,
  },
  dropdownLoader:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 20 },
  dropdownLoaderText: { fontSize: 14, color: '#8A92A6' },
  dropdownEmpty:      { alignItems: 'center', padding: 24, gap: 8 },
  dropdownEmptyIcon:  { fontSize: 28 },
  dropdownEmptyText:  { fontSize: 14, color: '#8A92A6' },
  dropdownItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12, height: DROPDOWN_ITEM_HEIGHT,
  },
  dropdownItemBorder: { borderBottomWidth: 1, borderBottomColor: '#2D3748' },
  dropdownItemActive: { backgroundColor: '#1A2332' },
  dropdownAvatar: {
    width: 38, height: 38, borderRadius: 10, backgroundColor: '#D4AF37',
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  dropdownAvatarIcon: { fontSize: 18 },
  dropdownItemInfo:   { flex: 1 },
  dropdownItemName:   { fontSize: 14, fontWeight: '600', color: '#FFFFFF', marginBottom: 2 },
  dropdownItemSub:    { fontSize: 12, color: '#8A92A6' },
  checkIcon:          { fontSize: 16 },
  retryBtn: {
    marginTop: 8, paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 8, borderWidth: 1, borderColor: '#D4AF37',
  },
  retryText: { fontSize: 13, fontWeight: '600', color: '#D4AF37' },

  // ── Notes ─────────────────────────────────────────────────────────────────────
  notesInput: {
    backgroundColor: '#0A1120', borderRadius: 16,
    borderWidth: 1.5, borderColor: '#2D3748',
    paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, color: '#4A90E2',
    minHeight: 110, textAlignVertical: 'top',
  },

  // ── Attachment ────────────────────────────────────────────────────────────────
  attachBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0A1120', borderRadius: 16,
    borderWidth: 1.5, borderColor: '#2D3748', borderStyle: 'dashed',
    paddingHorizontal: 16, paddingVertical: 18, gap: 12,
  },
  attachBtnIcon:     { fontSize: 22 },
  attachBtnText:     { fontSize: 15, fontWeight: '600', color: '#D4AF37', flex: 1 },
  attachBtnSub:      { fontSize: 11, color: '#4A5568' },
  attachPreviewRow:  { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  attachPreviewWrap: { position: 'relative' },
  attachPreview:     { width: 72, height: 72, borderRadius: 10, backgroundColor: '#1A2332' },
  attachRemove: {
    position: 'absolute', top: -6, right: -6,
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: '#E53E3E', justifyContent: 'center', alignItems: 'center',
  },
  attachRemoveText: { fontSize: 10, color: '#FFFFFF', fontWeight: '700' },

  // ── Submit ────────────────────────────────────────────────────────────────────
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#D4AF37', borderRadius: 14,
    paddingVertical: 16, marginTop: 28, gap: 8,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnIcon:     { fontSize: 18 },
  submitBtnText:     { fontSize: 16, fontWeight: '700', color: '#0A1120' },
  cancelEditBtn:     { alignItems: 'center', marginTop: 12, paddingVertical: 10 },
  cancelEditText:    { fontSize: 14, color: '#8A92A6', fontWeight: '600' },

  // ── Empty State ───────────────────────────────────────────────────────────────
  emptyWrap: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 40, gap: 10,
  },
  emptyIcon:     { fontSize: 52, marginBottom: 8 },
  emptyTitle:    { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },
  emptySubtitle: { fontSize: 14, color: '#8A92A6', textAlign: 'center' },
  emptyAddBtn: {
    marginTop: 16, paddingHorizontal: 24, paddingVertical: 12,
    backgroundColor: '#D4AF37', borderRadius: 12,
  },
  emptyAddBtnText: { fontSize: 14, fontWeight: '700', color: '#0A1120' },

  // ── Record Cards ──────────────────────────────────────────────────────────────
  recordCard: {
    backgroundColor: '#0F1825', borderRadius: 20,
    borderWidth: 1, borderColor: '#2D3748',
    padding: 18, marginBottom: 16,
  },
  recordCardHeader:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  recordCardHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  recordCardIconWrap: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: '#1A2332', borderWidth: 1, borderColor: '#D4AF37',
    justifyContent: 'center', alignItems: 'center',
  },
  recordCardIcon:  { fontSize: 22 },
  recordCardTitle: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  recordCardDate:  { fontSize: 12, color: '#8A92A6', marginTop: 2 },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 7,
    backgroundColor: '#1A2332', borderRadius: 10,
    borderWidth: 1, borderColor: '#D4AF37',
  },
  editBtnIcon:   { fontSize: 14 },
  editBtnText:   { fontSize: 13, fontWeight: '600', color: '#D4AF37' },
  recordDivider: { height: 1, backgroundColor: '#2D3748', marginVertical: 14 },
  recordRow:     { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 },
  recordRowIcon: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: '#D4AF37',
    justifyContent: 'center', alignItems: 'center',
  },
  recordRowInfo:  { flex: 1 },
  recordRowLabel: { fontSize: 10, fontWeight: '700', color: '#4A5568', letterSpacing: 0.8, marginBottom: 2 },
  recordRowValue: { fontSize: 14, fontWeight: '600', color: '#FFFFFF' },
  recordRowSub:   { fontSize: 12, color: '#8A92A6', marginTop: 2 },
  recordNotes: {
    backgroundColor: '#0A1120', borderRadius: 12,
    padding: 12, marginTop: 4, marginBottom: 12,
    borderWidth: 1, borderColor: '#2D3748',
  },
  recordNotesLabel:  { fontSize: 10, fontWeight: '700', color: '#4A5568', letterSpacing: 0.8, marginBottom: 6 },
  recordNotesText:   { fontSize: 13, color: '#CBD5E0', lineHeight: 20 },
  recordAttachments: { marginTop: 4 },
});

export default AssignGpsScreen;