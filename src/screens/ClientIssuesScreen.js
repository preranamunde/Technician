import React, { Component } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Image,
  ActionSheetIOS,
  Platform,
  Modal,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';

// ─── Static Issues Data ────────────────────────────────────────────────────
const ISSUES = [
  {
    id: '1',
    subject: 'App Crashes on Profile Edit',
    description: 'Whenever I try to edit my profile picture, the app crashes unexpectedly. This happens consistently on Android 13.',
    date: '28 Mar 2025',
    status: 'open',
    priority: 'high',
  },
  {
    id: '2',
    subject: 'Notifications Not Received',
    description: 'Push notifications stopped working after the last update (v2.3.1). All notification permissions are enabled.',
    date: '25 Mar 2025',
    status: 'resolved',
    priority: 'medium',
  },
  {
    id: '3',
    subject: 'GPS Tracking Delay',
    description: 'Real-time tracking shows a delay of 3–5 minutes. Vehicle position is not updating correctly on the map.',
    date: '20 Mar 2025',
    status: 'pending',
    priority: 'high',
  },
  {
    id: '4',
    subject: 'Login Page Blank on iOS',
    description: 'On iPhone 14 Pro, the login screen loads blank for about 10 seconds before showing content.',
    date: '15 Mar 2025',
    status: 'closed',
    priority: 'low',
  },
];

const STATUS_CONFIG = {
  open:     { label: 'Open',     color: '#3477eb', bg: 'rgba(52,119,235,0.15)',  icon: 'lock-open-outline'    },
  pending:  { label: 'Pending',  color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', icon: 'clock-outline'        },
  resolved: { label: 'Resolved', color: '#10b981', bg: 'rgba(16,185,129,0.15)', icon: 'check-circle-outline' },
  closed:   { label: 'Closed',   color: '#64748b', bg: 'rgba(100,116,139,0.15)',icon: 'lock-outline'         },
};

const PRIORITY_CONFIG = {
  high:   { label: 'High',   color: '#ef4444', bg: 'rgba(239,68,68,0.12)'   },
  medium: { label: 'Medium', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)'  },
  low:    { label: 'Low',    color: '#10b981', bg: 'rgba(16,185,129,0.12)'  },
};

const PRIORITY_OPTIONS = ['high', 'medium', 'low'];
const MAX_FILES = 5;

// ══════════════════════════════════════════════════════════════
// MAIN SCREEN
// ══════════════════════════════════════════════════════════════
class ClientIssuesScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeTab:     'submit',
      subject:       '',
      description:   '',
      selectedFiles: [],
      priority:      'medium',
    };
  }

  // ── File helpers ────────────────────────────────────────────
  appendFiles = (assets) => {
    this.setState(prev => {
      const slots = MAX_FILES - prev.selectedFiles.length;
      if (slots <= 0) {
        Alert.alert('Limit Reached', `Maximum ${MAX_FILES} images allowed.`);
        return null;
      }
      const incoming = assets.slice(0, slots).map(a => ({
        uri:  a.uri,
        name: a.fileName || `image_${Date.now()}.jpg`,
        type: a.type     || 'image/jpeg',
      }));
      if (assets.length > slots)
        Alert.alert('Limit Reached', `Only ${slots} image(s) added. Max is ${MAX_FILES}.`);
      return { selectedFiles: [...prev.selectedFiles, ...incoming] };
    });
  };

  openGallery = () => {
    launchImageLibrary(
      { mediaType: 'photo', quality: 0.8, maxWidth: 1920, maxHeight: 1080, selectionLimit: MAX_FILES },
      res => {
        if (res.didCancel) return;
        if (res.errorCode) { Alert.alert('Gallery Error', res.errorMessage || 'Could not open gallery.'); return; }
        if (res.assets?.length) this.appendFiles(res.assets);
      },
    );
  };

  openCamera = () => {
    launchCamera(
      { mediaType: 'photo', quality: 0.8, maxWidth: 1920, maxHeight: 1080, saveToPhotos: false },
      res => {
        if (res.didCancel) return;
        if (res.errorCode === 'camera_unavailable') { Alert.alert('Unavailable', 'Camera not available.'); return; }
        if (res.errorCode === 'permission') { Alert.alert('Permission Required', 'Enable camera permission in Settings.'); return; }
        if (res.errorCode) { Alert.alert('Camera Error', res.errorMessage || 'Could not open camera.'); return; }
        if (res.assets?.length) this.appendFiles(res.assets);
      },
    );
  };

  handlePickImage = () => {
    if (this.state.selectedFiles.length >= MAX_FILES) {
      Alert.alert('Limit Reached', `Maximum ${MAX_FILES} images allowed.`);
      return;
    }
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        { options: ['Cancel', 'Take Photo', 'Choose from Gallery'], cancelButtonIndex: 0 },
        idx => { if (idx === 1) this.openCamera(); else if (idx === 2) this.openGallery(); },
      );
    } else {
      Alert.alert('Add Image', 'Choose an option', [
        { text: 'Take Photo',          onPress: this.openCamera  },
        { text: 'Choose from Gallery', onPress: this.openGallery },
        { text: 'Cancel', style: 'cancel' },
      ], { cancelable: true });
    }
  };

  handleRemoveFile = index =>
    this.setState(prev => ({ selectedFiles: prev.selectedFiles.filter((_, i) => i !== index) }));

  // ── Form ────────────────────────────────────────────────────
  resetForm = () => this.setState({ subject: '', description: '', selectedFiles: [], priority: 'medium' });

  handleSubmit = () => {
    const { subject, description } = this.state;
    if (!subject.trim())     { Alert.alert('Validation', 'Please enter a subject.'); return; }
    if (!description.trim()) { Alert.alert('Validation', 'Please describe the issue.'); return; }

    Alert.alert('✅ Submitted', 'Your issue has been submitted. Our team will get back to you shortly.', [
      { text: 'OK', onPress: () => { this.resetForm(); this.setState({ activeTab: 'issues' }); } },
    ]);
  };

  // ── Render: Submit Tab ───────────────────────────────────────
  renderSubmitTab = () => {
    const { subject, description, selectedFiles, priority } = this.state;

    return (
      <View style={styles.formCard}>

        {/* Priority Selector */}
        <Text style={styles.label}>Priority *</Text>
        <View style={styles.priorityRow}>
          {PRIORITY_OPTIONS.map(p => {
            const cfg      = PRIORITY_CONFIG[p];
            const selected = priority === p;
            return (
              <TouchableOpacity
                key={p}
                style={[
                  styles.priorityChip,
                  { borderColor: cfg.color, backgroundColor: selected ? cfg.bg : 'transparent' },
                ]}
                onPress={() => this.setState({ priority: p })}
                activeOpacity={0.8}
              >
                <View style={[styles.priorityDot, { backgroundColor: cfg.color }]} />
                <Text style={[styles.priorityChipText, { color: selected ? cfg.color : '#8A92A6' }]}>
                  {cfg.label}
                </Text>
                {selected && <Icon name="check" size={13} color={cfg.color} />}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Subject */}
        <Text style={styles.label}>Subject *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. App crashes on login"
          placeholderTextColor="#4A5568"
          value={subject}
          onChangeText={t => this.setState({ subject: t })}
        />

        {/* Description */}
        <Text style={styles.label}>Describe the Issue *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Describe the problem in detail, steps to reproduce, device info..."
          placeholderTextColor="#4A5568"
          value={description}
          onChangeText={t => this.setState({ description: t })}
          multiline
        />

        {/* Attachments */}
        <Text style={styles.label}>
          Attachments{' '}
          <Text style={styles.labelHint}>(Optional · {selectedFiles.length}/{MAX_FILES})</Text>
        </Text>

        <TouchableOpacity
          style={[styles.attachBtn, selectedFiles.length >= MAX_FILES && styles.attachBtnDisabled]}
          onPress={this.handlePickImage}
          disabled={selectedFiles.length >= MAX_FILES}
          activeOpacity={0.8}
        >
          <Icon name="image-plus" size={20} color={selectedFiles.length >= MAX_FILES ? '#4A5568' : '#ef4444'} />
          <Text style={[styles.attachBtnText, selectedFiles.length >= MAX_FILES && styles.attachBtnTextDisabled]}>
            Attach Screenshots
          </Text>
        </TouchableOpacity>

        {selectedFiles.length > 0 && (
          <View style={styles.previewSection}>
            <Text style={styles.previewTitle}>Attached ({selectedFiles.length})</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.previewRow}>
              {selectedFiles.map((file, index) => (
                <View key={index} style={styles.previewItem}>
                  <Image source={{ uri: file.uri }} style={styles.previewImg} resizeMode="cover" />
                  <TouchableOpacity onPress={() => this.handleRemoveFile(index)} style={styles.previewRemoveBtn}>
                    <Icon name="close-circle" size={22} color="#ef4444" />
                  </TouchableOpacity>
                  <Text style={styles.previewName} numberOfLines={1}>{file.name}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Submit Button */}
        <TouchableOpacity style={styles.submitBtn} onPress={this.handleSubmit} activeOpacity={0.85}>
          <Icon name="bug-check" size={18} color="#0A1120" />
          <Text style={styles.submitBtnText}>Submit Issue</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // ── Render: Issues List Tab ──────────────────────────────────
  renderIssuesTab = () => {
    const counts = {
      open:     ISSUES.filter(i => i.status === 'open').length,
      pending:  ISSUES.filter(i => i.status === 'pending').length,
      resolved: ISSUES.filter(i => i.status === 'resolved').length,
      closed:   ISSUES.filter(i => i.status === 'closed').length,
    };

    return (
      <View>
        {/* Summary Strip */}
        <View style={styles.summaryStrip}>
          {Object.entries(counts).map(([key, count], i, arr) => {
            const cfg = STATUS_CONFIG[key];
            return (
              <React.Fragment key={key}>
                <View style={styles.summaryItem}>
                  <Text style={[styles.summaryCount, { color: cfg.color }]}>{count}</Text>
                  <Text style={styles.summaryLabel}>{cfg.label}</Text>
                </View>
                {i < arr.length - 1 && <View style={styles.summaryDivider} />}
              </React.Fragment>
            );
          })}
        </View>

        {/* Section Label */}
        <View style={styles.sectionLabelRow}>
          <Text style={styles.sectionLabelText}>ALL ISSUES</Text>
          <Text style={styles.sectionLabelCount}>{ISSUES.length} total</Text>
        </View>

        {/* Issue Cards */}
        {ISSUES.map(issue => {
          const statusCfg   = STATUS_CONFIG[issue.status]   || STATUS_CONFIG.open;
          const priorityCfg = PRIORITY_CONFIG[issue.priority] || PRIORITY_CONFIG.medium;

          return (
            <View key={issue.id} style={styles.issueCard}>
              {/* Card Header */}
              <View style={styles.issueCardHeader}>
                {/* Priority badge */}
                <View style={[styles.priorityBadge, { backgroundColor: priorityCfg.bg }]}>
                  <View style={[styles.priorityDot, { backgroundColor: priorityCfg.color }]} />
                  <Text style={[styles.priorityBadgeText, { color: priorityCfg.color }]}>
                    {priorityCfg.label}
                  </Text>
                </View>

                {/* Status badge */}
                <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
                  <Icon name={statusCfg.icon} size={11} color={statusCfg.color} style={{ marginRight: 3 }} />
                  <Text style={[styles.statusText, { color: statusCfg.color }]}>{statusCfg.label}</Text>
                </View>
              </View>

              {/* Subject */}
              <Text style={styles.issueSubject}>{issue.subject}</Text>

              {/* Description */}
              <Text style={styles.issueDescription} numberOfLines={2}>{issue.description}</Text>

              {/* Footer */}
              <View style={styles.issueFooter}>
                <Icon name="calendar-outline" size={12} color="#4A5568" />
                <Text style={styles.issueDate}>{issue.date}</Text>
                <View style={styles.issueIdBadge}>
                  <Text style={styles.issueIdText}>#ISS-{issue.id.padStart(4, '0')}</Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  // ── Main Render ─────────────────────────────────────────────
  render() {
    const { navigation } = this.props;
    const { activeTab }  = this.state;

    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <StatusBar barStyle="light-content" backgroundColor="#0A1120" />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <Icon name="arrow-left" size={22} color="#ef4444" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerLabel}>EXECUTIVE SALES SUITE</Text>
            <Text style={styles.headerTitle}>Client Issues</Text>
          </View>
          <View style={styles.headerRight} />
        </View>

        {/* Tabs */}
        <View style={styles.tabBar}>
          {[
            { key: 'submit', icon: 'bug-outline',           label: 'Report Issue' },
            { key: 'issues', icon: 'clipboard-list-outline', label: 'View Issues'  },
          ].map(({ key, icon, label }) => (
            <TouchableOpacity
              key={key}
              style={[styles.tab, activeTab === key && styles.tabActive]}
              onPress={() => this.setState({ activeTab: key })}
              activeOpacity={0.8}
            >
              <Icon name={icon} size={18} color={activeTab === key ? '#ef4444' : '#4A5568'} />
              <Text style={[styles.tabText, activeTab === key && styles.tabTextActive]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Content */}
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {activeTab === 'submit' && this.renderSubmitTab()}
            {activeTab === 'issues' && this.renderIssuesTab()}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }
}

// ─── Styles ────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#0A1120' },
  scrollContent: { padding: 16, paddingBottom: 48 },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: '#1A2332',
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 12, backgroundColor: '#1A2332',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#ef4444',
  },
  headerCenter: { alignItems: 'center' },
  headerLabel:  { fontSize: 10, fontWeight: '700', color: '#8B7355', letterSpacing: 2 },
  headerTitle:  { fontSize: 16, fontWeight: '700', color: '#FFFFFF', marginTop: 2 },
  headerRight:  { width: 44 },

  // Tab Bar
  tabBar: {
    flexDirection: 'row', backgroundColor: '#0F1825',
    borderBottomWidth: 1, borderBottomColor: '#1A2332',
  },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 7, paddingVertical: 14,
    borderBottomWidth: 3, borderBottomColor: 'transparent',
  },
  tabActive:     { borderBottomColor: '#ef4444' },
  tabText:       { fontSize: 13, fontWeight: '600', color: '#4A5568' },
  tabTextActive: { color: '#ef4444' },

  // ── Submit Form ─────────────────────────────────────────────
  formCard: {
    backgroundColor: '#0F1825', borderRadius: 16,
    padding: 20, borderWidth: 1, borderColor: '#1A2332',
  },
  label:     { fontSize: 13, fontWeight: '600', color: '#CBD5E0', marginBottom: 8, marginTop: 12 },
  labelHint: { fontSize: 11, fontWeight: '400', color: '#4A5568' },

  // Priority selector
  priorityRow: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  priorityChip: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 5, borderWidth: 1.5, borderRadius: 10, paddingVertical: 9,
  },
  priorityDot:      { width: 7, height: 7, borderRadius: 3.5 },
  priorityChipText: { fontSize: 12, fontWeight: '700' },

  input: {
    borderWidth: 1, borderColor: '#1A2332', borderRadius: 10,
    padding: 13, fontSize: 14, color: '#FFFFFF',
    backgroundColor: '#0A1120', marginBottom: 4,
  },
  textArea: { height: 110, textAlignVertical: 'top' },

  attachBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, borderWidth: 1.5, borderColor: '#ef4444', borderStyle: 'dashed',
    borderRadius: 10, paddingVertical: 12, marginTop: 4, marginBottom: 4,
    backgroundColor: 'rgba(239,68,68,0.05)',
  },
  attachBtnDisabled:     { borderColor: '#2D3748', backgroundColor: 'transparent' },
  attachBtnText:         { fontSize: 14, fontWeight: '600', color: '#ef4444' },
  attachBtnTextDisabled: { color: '#4A5568' },

  previewSection: { marginTop: 10, marginBottom: 4 },
  previewTitle:   { fontSize: 12, fontWeight: '600', color: '#8A92A6', marginBottom: 8 },
  previewRow:     { flexDirection: 'row', gap: 10, paddingBottom: 4 },
  previewItem:    { alignItems: 'center', width: 76 },
  previewImg: {
    width: 76, height: 76, borderRadius: 10,
    borderWidth: 1, borderColor: '#2D3748', backgroundColor: '#1A2332',
  },
  previewRemoveBtn: { position: 'absolute', top: -7, right: -7, backgroundColor: '#0A1120', borderRadius: 12 },
  previewName:      { fontSize: 9, color: '#4A5568', marginTop: 4, width: 76, textAlign: 'center' },

  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, backgroundColor: '#ef4444',
    paddingVertical: 15, borderRadius: 12, marginTop: 20,
  },
  submitBtnText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },

  // ── Issues List ─────────────────────────────────────────────
  summaryStrip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0F1825', borderRadius: 16,
    borderWidth: 1, borderColor: '#1A2332',
    paddingVertical: 14, marginBottom: 20,
  },
  summaryItem:    { flex: 1, alignItems: 'center' },
  summaryDivider: { width: 1, height: 30, backgroundColor: '#1A2332' },
  summaryCount:   { fontSize: 20, fontWeight: '800', marginBottom: 3 },
  summaryLabel:   { fontSize: 10, color: '#4A5568', fontWeight: '600', letterSpacing: 0.4 },

  sectionLabelRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12,
  },
  sectionLabelText:  { fontSize: 11, fontWeight: '700', color: '#4A5568', letterSpacing: 1.5 },
  sectionLabelCount: { fontSize: 11, color: '#4A5568' },

  issueCard: {
    backgroundColor: '#0F1825', borderRadius: 14,
    borderWidth: 1, borderColor: '#1A2332',
    padding: 16, marginBottom: 12, gap: 8,
  },
  issueCardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },

  priorityBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4,
  },
  priorityBadgeText: { fontSize: 11, fontWeight: '700' },

  statusBadge: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 20, paddingHorizontal: 9, paddingVertical: 3,
  },
  statusText: { fontSize: 11, fontWeight: '700' },

  issueSubject:     { fontSize: 15, fontWeight: '700', color: '#FFFFFF', lineHeight: 21 },
  issueDescription: { fontSize: 13, color: '#8A92A6', lineHeight: 19 },

  issueFooter: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  issueDate:   { fontSize: 12, color: '#4A5568', flex: 1 },
  issueIdBadge: {
    backgroundColor: '#1A2332', borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  issueIdText: { fontSize: 10, fontWeight: '700', color: '#4A5568', letterSpacing: 0.5 },
});

export default ClientIssuesScreen;