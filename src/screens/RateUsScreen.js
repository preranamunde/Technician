import React, { Component } from 'react';
import {
  View, Text, StyleSheet, StatusBar,
  TouchableOpacity, ScrollView, Alert, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const STORE_URL = 'https://play.google.com/store/apps/details?id=com.yourapp';

const ASPECTS = [
  { id: '1', label: 'Ease of Use',       icon: 'gesture-tap' },
  { id: '2', label: 'GPS Accuracy',      icon: 'crosshairs-gps' },
  { id: '3', label: 'Customer Support',  icon: 'headset' },
  { id: '4', label: 'App Performance',   icon: 'lightning-bolt' },
];

class RateUsScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      overallRating: 0,
      hoverRating:   0,
      aspectRatings: { '1': 0, '2': 0, '3': 0, '4': 0 },
      submitted:     false,
    };
  }

  setAspectRating = (id, val) => {
    this.setState((prev) => ({
      aspectRatings: { ...prev.aspectRatings, [id]: val },
    }));
  };

  handleSubmit = () => {
    const { overallRating } = this.state;
    if (overallRating === 0) {
      Alert.alert('Rating Required', 'Please select an overall star rating.');
      return;
    }
    if (overallRating >= 4) {
      Alert.alert(
        '🎉 Thank You!',
        'We\'re thrilled you love YourApp! Would you like to leave a review on the store?',
        [
          { text: 'Not Now', style: 'cancel', onPress: () => this.setState({ submitted: true }) },
          { text: 'Rate on Store', onPress: () => { Linking.openURL(STORE_URL); this.setState({ submitted: true }); } },
        ]
      );
    } else {
      Alert.alert('Thank You for Your Feedback', 'We\'ll use your input to improve the app.', [
        { text: 'OK', onPress: () => this.setState({ submitted: true }) },
      ]);
    }
  };

  renderStarRow = (count, onPress, size = 36) => {
    return (
      <View style={styles.starRow}>
        {Array.from({ length: 5 }, (_, i) => (
          <TouchableOpacity key={i} onPress={() => onPress(i + 1)} activeOpacity={0.7}>
            <Icon
              name={i < count ? 'star' : 'star-outline'}
              size={size}
              color={i < count ? '#D4AF37' : '#2D3748'}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  render() {
    const { navigation } = this.props;
    const { overallRating, aspectRatings, submitted } = this.state;

    if (submitted) {
      return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
          <StatusBar barStyle="light-content" backgroundColor="#0A1120" />
          <View style={styles.header}>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
              <Icon name="arrow-left" size={22} color="#D4AF37" />
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <Text style={styles.headerLabel}>EXECUTIVE SALES SUITE</Text>
              <Text style={styles.headerTitle}>Rate Us</Text>
            </View>
            <View style={styles.headerRight} />
          </View>
          <View style={styles.thankYouWrap}>
            <View style={styles.thankYouIcon}>
              <Icon name="star-circle" size={56} color="#D4AF37" />
            </View>
            <Text style={styles.thankYouTitle}>Thank You! 🎉</Text>
            <Text style={styles.thankYouText}>Your rating has been submitted. We appreciate your feedback!</Text>
            <TouchableOpacity style={styles.doneBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.doneBtnText}>Back to Dashboard</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      );
    }

    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <StatusBar barStyle="light-content" backgroundColor="#0A1120" />

        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <Icon name="arrow-left" size={22} color="#D4AF37" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerLabel}>EXECUTIVE SALES SUITE</Text>
            <Text style={styles.headerTitle}>Rate Us</Text>
          </View>
          <View style={styles.headerRight} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

          {/* Overall Rating */}
          <View style={styles.overallCard}>
            <View style={styles.overallIcon}>
              <Icon name="star-circle-outline" size={36} color="#0A1120" />
            </View>
            <Text style={styles.overallTitle}>Rate Your Experience</Text>
            <Text style={styles.overallSubtitle}>How would you rate YourApp overall?</Text>
            {this.renderStarRow(overallRating, (v) => this.setState({ overallRating: v }), 42)}
            <Text style={styles.ratingHint}>
              {overallRating === 0 ? 'Tap a star to rate'
                : overallRating <= 2 ? '😕 We\'ll work to improve!'
                : overallRating === 3 ? '🙂 Thanks for the honest feedback!'
                : overallRating === 4 ? '😊 Great! We\'re glad you like it!'
                : '🌟 Amazing! You made our day!'}
            </Text>
          </View>

          {/* Aspect Ratings */}
          <View style={styles.sectionLabel}>
            <Text style={styles.sectionLabelText}>RATE SPECIFIC ASPECTS</Text>
          </View>

          {ASPECTS.map((aspect) => (
            <View key={aspect.id} style={styles.aspectCard}>
              <View style={styles.aspectLeft}>
                <View style={styles.aspectIcon}>
                  <Icon name={aspect.icon} size={20} color="#D4AF37" />
                </View>
                <Text style={styles.aspectLabel}>{aspect.label}</Text>
              </View>
              {this.renderStarRow(
                aspectRatings[aspect.id],
                (v) => this.setAspectRating(aspect.id, v),
                22
              )}
            </View>
          ))}

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, overallRating === 0 && styles.submitBtnDisabled]}
            onPress={this.handleSubmit}
            activeOpacity={0.8}
          >
            <Icon name="send" size={18} color="#0A1120" style={{ marginRight: 8 }} />
            <Text style={styles.submitBtnText}>Submit Rating</Text>
          </TouchableOpacity>

        </ScrollView>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#0A1120' },
  scrollContent: { paddingBottom: 40 },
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
  headerCenter: { alignItems: 'center' },
  headerLabel:  { fontSize: 10, fontWeight: '700', color: '#8B7355', letterSpacing: 2 },
  headerTitle:  { fontSize: 16, fontWeight: '700', color: '#FFFFFF', marginTop: 2 },
  headerRight:  { width: 44 },

  overallCard: {
    alignItems: 'center', margin: 20,
    backgroundColor: '#D4AF37', borderRadius: 24, padding: 28,
  },
  overallIcon: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  overallTitle:    { fontSize: 20, fontWeight: '800', color: '#0A1120', marginBottom: 4 },
  overallSubtitle: { fontSize: 13, color: '#0A1120', opacity: 0.7, marginBottom: 16 },
  starRow:         { flexDirection: 'row', gap: 8, marginBottom: 12 },
  ratingHint:      { fontSize: 13, color: '#0A1120', fontWeight: '600' },

  sectionLabel:     { paddingHorizontal: 20, marginBottom: 12 },
  sectionLabelText: { fontSize: 11, fontWeight: '700', color: '#4A5568', letterSpacing: 1.5 },

  aspectCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#0F1825', borderRadius: 16,
    borderWidth: 1, borderColor: '#2D3748',
    marginHorizontal: 20, marginBottom: 10, padding: 14,
  },
  aspectLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  aspectIcon: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: '#1A2332', borderWidth: 1, borderColor: '#8B7355',
    justifyContent: 'center', alignItems: 'center',
  },
  aspectLabel: { fontSize: 14, fontWeight: '600', color: '#FFFFFF' },

  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#D4AF37', borderRadius: 18,
    paddingVertical: 16, marginHorizontal: 20, marginTop: 16,
    elevation: 6, shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  submitBtnDisabled: { opacity: 0.45 },
  submitBtnText:     { fontSize: 16, fontWeight: '700', color: '#0A1120' },

  // Thank you state
  thankYouWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  thankYouIcon: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#1A2332', borderWidth: 2, borderColor: '#D4AF37',
    justifyContent: 'center', alignItems: 'center', marginBottom: 20,
  },
  thankYouTitle: { fontSize: 26, fontWeight: '800', color: '#FFFFFF', marginBottom: 12 },
  thankYouText:  { fontSize: 14, color: '#8A92A6', textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  doneBtn: {
    backgroundColor: '#D4AF37', borderRadius: 16,
    paddingVertical: 14, paddingHorizontal: 32,
  },
  doneBtnText: { fontSize: 15, fontWeight: '700', color: '#0A1120' },
});

export default RateUsScreen;