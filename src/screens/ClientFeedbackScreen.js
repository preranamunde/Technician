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

// ─── Static Reviews Data ───────────────────────────────────────────────────
const FEEDBACKS = [
  {
    id: '1', name: 'Sarah Jenkins', rating: 5, date: '28 Mar 2025',
    comment: 'Excellent service! The GPS installation was quick and the team was very professional.',
  },
  {
    id: '2', name: 'Michael Torres', rating: 4, date: '25 Mar 2025',
    comment: 'Very happy with the tracking system. Real-time updates work perfectly.',
  },
  {
    id: '3', name: 'Priya Sharma', rating: 5, date: '22 Mar 2025',
    comment: 'Great experience from start to finish. Highly recommended!',
  },
  {
    id: '4', name: 'James Okafor', rating: 3, date: '18 Mar 2025',
    comment: 'Good service overall. Installation took a bit longer than expected.',
  },
  {
    id: '5', name: 'Linda Chen', rating: 5, date: '14 Mar 2025',
    comment: 'Outstanding! The dashboard is intuitive and the support team is always helpful.',
  },
];

const MAX_FILES = 5;

const renderStars = (rating, size = 14) =>
  Array.from({ length: 5 }, (_, i) => (
    <Icon key={i} name={i < rating ? 'star' : 'star-outline'} size={size} color="#D4AF37" />
  ));

// ══════════════════════════════════════════════════════════════
// MAIN SCREEN
// ══════════════════════════════════════════════════════════════
class ClientFeedbackScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeTab:     'submit',   // 'submit' | 'reviews'
      subject:       '',
      description:   '',
      selectedFiles: [],
      starRating:    0,          // user's selected star rating for submission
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
        uri:      a.uri,
        name:     a.fileName || `image_${Date.now()}.jpg`,
        type:     a.type     || 'image/jpeg',
      }));
      if (assets.length > slots) {
        Alert.alert('Limit Reached', `Only ${slots} image(s) added. Max is ${MAX_FILES}.`);
      }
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
        { text: 'Take Photo',          onPress: this.openCamera   },
        { text: 'Choose from Gallery', onPress: this.openGallery  },
        { text: 'Cancel', style: 'cancel' },
      ], { cancelable: true });
    }
  };

  handleRemoveFile = index =>
    this.setState(prev => ({ selectedFiles: prev.selectedFiles.filter((_, i) => i !== index) }));

  // ── Form ────────────────────────────────────────────────────
  resetForm = () => this.setState({ subject: '', description: '', selectedFiles: [], starRating: 0 });

  handleSubmit = () => {
    const { subject, description, starRating } = this.state;
    if (!subject.trim())     { Alert.alert('Validation', 'Please enter a subject.'); return; }
    if (!description.trim()) { Alert.alert('Validation', 'Please enter your feedback.'); return; }
    if (starRating === 0)    { Alert.alert('Validation', 'Please select a star rating.'); return; }

    Alert.alert('✅ Submitted', 'Thank you! Your feedback has been submitted.', [
      { text: 'OK', onPress: () => { this.resetForm(); this.setState({ activeTab: 'reviews' }); } },
    ]);
  };

  // ── Render: Submit Tab ───────────────────────────────────────
  renderSubmitTab = () => {
    const { subject, description, selectedFiles, starRating } = this.state;

    return (
      <View style={styles.formCard}>

        {/* Star Rating Selector */}
        <Text style={styles.label}>Your Rating *</Text>
        <View style={styles.starSelectorRow}>
          {Array.from({ length: 5 }, (_, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => this.setState({ starRating: i + 1 })}
              activeOpacity={0.7}
              style={styles.starBtn}
            >
              <Icon
                name={i < starRating ? 'star' : 'star-outline'}
                size={32}
                color="#D4AF37"
              />
            </TouchableOpacity>
          ))}
          {starRating > 0 && (
            <Text style={styles.starLabel}>
              {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][starRating]}
            </Text>
          )}
        </View>

        {/* Subject */}
        <Text style={styles.label}>Subject *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Great tracking experience"
          placeholderTextColor="#4A5568"
          value={subject}
          onChangeText={t => this.setState({ subject: t })}
        />

        {/* Feedback */}
        <Text style={styles.label}>Your Feedback *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Write your detailed feedback here..."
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
          <Icon name="image-plus" size={20} color={selectedFiles.length >= MAX_FILES ? '#4A5568' : '#D4AF37'} />
          <Text style={[styles.attachBtnText, selectedFiles.length >= MAX_FILES && styles.attachBtnTextDisabled]}>
            Add Images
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
          <Icon name="send" size={18} color="#0A1120" />
          <Text style={styles.submitBtnText}>Submit Feedback</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // ── Render: Reviews Tab ─────────────────────────────────────
  renderReviewsTab = () => {
    const avgRating = (FEEDBACKS.reduce((s, f) => s + f.rating, 0) / FEEDBACKS.length).toFixed(1);

    return (
      <View>
        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryLeft}>
            <Text style={styles.avgRating}>{avgRating}</Text>
            <View style={styles.starsRow}>{renderStars(Math.round(parseFloat(avgRating)))}</View>
            <Text style={styles.totalReviews}>{FEEDBACKS.length} reviews</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRight}>
            {[5, 4, 3, 2, 1].map(star => {
              const count = FEEDBACKS.filter(f => f.rating === star).length;
              const pct   = (count / FEEDBACKS.length) * 100;
              return (
                <View key={star} style={styles.barRow}>
                  <Text style={styles.barLabel}>{star}</Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${pct}%` }]} />
                  </View>
                  <Text style={styles.barCount}>{count}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Section Label */}
        <View style={styles.sectionLabelRow}>
          <Text style={styles.sectionLabelText}>ALL REVIEWS</Text>
          <Text style={styles.sectionLabelCount}>{FEEDBACKS.length} total</Text>
        </View>

        {/* Review Cards */}
        {FEEDBACKS.map(fb => (
          <View key={fb.id} style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
              <View style={styles.avatarWrap}>
                <Icon name="account-circle" size={30} color="#D4AF37" />
              </View>
              <View style={styles.reviewMeta}>
                <Text style={styles.reviewName}>{fb.name}</Text>
                <Text style={styles.reviewDate}>{fb.date}</Text>
              </View>
              <View style={styles.ratingBadge}>
                <Icon name="star" size={12} color="#D4AF37" />
                <Text style={styles.ratingBadgeText}>{fb.rating}.0</Text>
              </View>
            </View>
            <View style={styles.starsRowSmall}>{renderStars(fb.rating, 13)}</View>
            <Text style={styles.reviewComment}>{fb.comment}</Text>
          </View>
        ))}
      </View>
    );
  };

  // ── Main Render ─────────────────────────────────────────────
  render() {
    const { navigation }  = this.props;
    const { activeTab }   = this.state;

    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <StatusBar barStyle="light-content" backgroundColor="#0A1120" />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <Icon name="arrow-left" size={22} color="#D4AF37" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerLabel}>EXECUTIVE SALES SUITE</Text>
            <Text style={styles.headerTitle}>Client Feedback</Text>
          </View>
          <View style={styles.headerRight} />
        </View>

        {/* Tabs */}
        <View style={styles.tabBar}>
          {[
            { key: 'submit',  icon: 'message-draw',          label: 'Give Feedback' },
            { key: 'reviews', icon: 'clipboard-list-outline', label: 'View Reviews'  },
          ].map(({ key, icon, label }) => (
            <TouchableOpacity
              key={key}
              style={[styles.tab, activeTab === key && styles.tabActive]}
              onPress={() => this.setState({ activeTab: key })}
              activeOpacity={0.8}
            >
              <Icon name={icon} size={18} color={activeTab === key ? '#D4AF37' : '#4A5568'} />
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
            {activeTab === 'submit'  && this.renderSubmitTab()}
            {activeTab === 'reviews' && this.renderReviewsTab()}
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
    borderWidth: 1, borderColor: '#D4AF37',
  },
  headerCenter:  { alignItems: 'center' },
  headerLabel:   { fontSize: 10, fontWeight: '700', color: '#8B7355', letterSpacing: 2 },
  headerTitle:   { fontSize: 16, fontWeight: '700', color: '#FFFFFF', marginTop: 2 },
  headerRight:   { width: 44 },

  // Tab Bar
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#0F1825',
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 7, paddingVertical: 14,
    borderBottomWidth: 3, borderBottomColor: 'transparent',
  },
  tabActive:     { borderBottomColor: '#D4AF37' },
  tabText:       { fontSize: 13, fontWeight: '600', color: '#4A5568' },
  tabTextActive: { color: '#D4AF37' },

  // ── Submit Form ─────────────────────────────────────────────
  formCard: {
    backgroundColor: '#0F1825', borderRadius: 16,
    padding: 20, borderWidth: 1, borderColor: '#1A2332',
  },
  label:     { fontSize: 13, fontWeight: '600', color: '#CBD5E0', marginBottom: 8, marginTop: 12 },
  labelHint: { fontSize: 11, fontWeight: '400', color: '#4A5568' },

  // Star selector
  starSelectorRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  starBtn:         { padding: 2 },
  starLabel: {
    marginLeft: 8, fontSize: 13, fontWeight: '700', color: '#D4AF37',
    backgroundColor: 'rgba(212,175,55,0.12)', paddingHorizontal: 10,
    paddingVertical: 3, borderRadius: 8, overflow: 'hidden',
  },

  input: {
    borderWidth: 1, borderColor: '#1A2332', borderRadius: 10,
    padding: 13, fontSize: 14, color: '#FFFFFF',
    backgroundColor: '#0A1120', marginBottom: 4,
  },
  textArea: { height: 110, textAlignVertical: 'top' },

  attachBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, borderWidth: 1.5, borderColor: '#D4AF37', borderStyle: 'dashed',
    borderRadius: 10, paddingVertical: 12, marginTop: 4, marginBottom: 4,
    backgroundColor: 'rgba(212,175,55,0.05)',
  },
  attachBtnDisabled:     { borderColor: '#2D3748', backgroundColor: 'transparent' },
  attachBtnText:         { fontSize: 14, fontWeight: '600', color: '#D4AF37' },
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
    gap: 10, backgroundColor: '#D4AF37',
    paddingVertical: 15, borderRadius: 12, marginTop: 20,
  },
  submitBtnText: { fontSize: 15, fontWeight: '800', color: '#0A1120' },

  // ── Reviews Tab ─────────────────────────────────────────────
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: '#0F1825', borderRadius: 20,
    borderWidth: 1, borderColor: '#2D3748', padding: 20,
    marginBottom: 20,
  },
  summaryLeft:    { alignItems: 'center', justifyContent: 'center', flex: 1 },
  avgRating:      { fontSize: 48, fontWeight: '800', color: '#D4AF37' },
  starsRow:       { flexDirection: 'row', gap: 2, marginTop: 4 },
  totalReviews:   { fontSize: 11, color: '#4A5568', marginTop: 6 },
  summaryDivider: { width: 1, backgroundColor: '#2D3748', marginHorizontal: 16 },
  summaryRight:   { flex: 1.2, justifyContent: 'center', gap: 6 },
  barRow:         { flexDirection: 'row', alignItems: 'center', gap: 6 },
  barLabel:       { fontSize: 11, color: '#8A92A6', width: 10, textAlign: 'right' },
  barTrack:       { flex: 1, height: 6, backgroundColor: '#1A2332', borderRadius: 3, overflow: 'hidden' },
  barFill:        { height: '100%', backgroundColor: '#D4AF37', borderRadius: 3 },
  barCount:       { fontSize: 10, color: '#4A5568', width: 14, textAlign: 'right' },

  sectionLabelRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionLabelText:  { fontSize: 11, fontWeight: '700', color: '#4A5568', letterSpacing: 1.5 },
  sectionLabelCount: { fontSize: 11, color: '#4A5568' },

  reviewCard: {
    backgroundColor: '#0F1825', borderRadius: 16,
    borderWidth: 1, borderColor: '#2D3748',
    marginBottom: 12, padding: 16,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatarWrap: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#1A2332', borderWidth: 1, borderColor: '#8B7355',
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  reviewMeta:  { flex: 1 },
  reviewName:  { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  reviewDate:  { fontSize: 11, color: '#4A5568', marginTop: 2 },
  ratingBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: 'rgba(212,175,55,0.12)', borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 4,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.3)',
  },
  ratingBadgeText: { fontSize: 12, fontWeight: '700', color: '#D4AF37' },
  starsRowSmall:   { flexDirection: 'row', gap: 2, marginBottom: 10 },
  reviewComment:   { fontSize: 13, color: '#8A92A6', lineHeight: 20 },
});

export default ClientFeedbackScreen;