import React, { Component } from 'react';
import {
  View, Text, StyleSheet, StatusBar,
  TouchableOpacity, ScrollView, Share, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const SHARE_OPTIONS = [
  { id: '1', label: 'Share via WhatsApp', icon: 'whatsapp',        color: '#4ADE80' },
  { id: '2', label: 'Share via Email',    icon: 'email-outline',   color: '#60A5FA' },
  { id: '3', label: 'Share via SMS',      icon: 'message-outline', color: '#D4AF37' },
  { id: '4', label: 'Copy Link',          icon: 'link-variant',    color: '#A78BFA' },
  { id: '5', label: 'More Options',       icon: 'share-variant',   color: '#F472B6' },
];

const SHARE_MESSAGE =
  '🚗 Check out YourApp — the #1 fleet GPS tracking platform!\n\nManage vehicles, assign GPS devices, and track in real-time.\n\n👉 Download now: https://yourapp.com';

class ShareUsScreen extends Component {
  handleShare = async (option) => {
    try {
      await Share.share({ message: SHARE_MESSAGE, title: 'Share YourApp' });
    } catch (e) {
      Alert.alert('Error', 'Could not open share dialog.');
    }
  };

  render() {
    const { navigation } = this.props;
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <StatusBar barStyle="light-content" backgroundColor="#0A1120" />

        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <Icon name="arrow-left" size={22} color="#D4AF37" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerLabel}>EXECUTIVE SALES SUITE</Text>
            <Text style={styles.headerTitle}>Share Us</Text>
          </View>
          <View style={styles.headerRight} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

          {/* Hero */}
          <View style={styles.hero}>
            <View style={styles.heroIcon}>
              <Icon name="share-variant" size={36} color="#0A1120" />
            </View>
            <Text style={styles.heroTitle}>Spread the Word!</Text>
            <Text style={styles.heroSubtitle}>
              Help your colleagues and partners discover the best fleet management platform.
            </Text>
          </View>

          {/* Preview Card */}
          <View style={styles.previewCard}>
            <Text style={styles.previewLabel}>SHARE MESSAGE PREVIEW</Text>
            <Text style={styles.previewText}>{SHARE_MESSAGE}</Text>
          </View>

          {/* Share Options */}
          <View style={styles.sectionLabel}>
            <Text style={styles.sectionLabelText}>SHARE VIA</Text>
          </View>

          {SHARE_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.id}
              style={styles.shareCard}
              onPress={() => this.handleShare(opt)}
              activeOpacity={0.8}
            >
              <View style={[styles.shareIcon, { borderColor: opt.color }]}>
                <Icon name={opt.icon} size={24} color={opt.color} />
              </View>
              <Text style={styles.shareLabel}>{opt.label}</Text>
              <Icon name="chevron-right" size={20} color="#4A5568" />
            </TouchableOpacity>
          ))}

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>1,200+</Text>
              <Text style={styles.statLabel}>Happy Clients</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>4.8★</Text>
              <Text style={styles.statLabel}>App Rating</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>15K+</Text>
              <Text style={styles.statLabel}>Devices Active</Text>
            </View>
          </View>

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

  hero: {
    alignItems: 'center', margin: 20,
    backgroundColor: '#D4AF37', borderRadius: 20, padding: 24,
  },
  heroIcon: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  heroTitle:    { fontSize: 20, fontWeight: '800', color: '#0A1120', marginBottom: 6 },
  heroSubtitle: { fontSize: 13, color: '#0A1120', opacity: 0.75, textAlign: 'center', lineHeight: 20 },

  previewCard: {
    backgroundColor: '#0F1825', borderRadius: 16,
    borderWidth: 1, borderColor: '#2D3748',
    marginHorizontal: 20, marginBottom: 20, padding: 16,
  },
  previewLabel: { fontSize: 10, fontWeight: '700', color: '#4A5568', letterSpacing: 1.2, marginBottom: 10 },
  previewText:  { fontSize: 13, color: '#8A92A6', lineHeight: 22 },

  sectionLabel:     { paddingHorizontal: 20, marginBottom: 12 },
  sectionLabelText: { fontSize: 11, fontWeight: '700', color: '#4A5568', letterSpacing: 1.5 },

  shareCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0F1825', borderRadius: 16,
    borderWidth: 1, borderColor: '#2D3748',
    marginHorizontal: 20, marginBottom: 10, padding: 16,
  },
  shareIcon: {
    width: 50, height: 50, borderRadius: 14,
    backgroundColor: '#1A2332', borderWidth: 1,
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  shareLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: '#FFFFFF' },

  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0F1825', borderRadius: 16,
    borderWidth: 1, borderColor: '#2D3748',
    marginHorizontal: 20, marginTop: 12, paddingVertical: 18,
  },
  statItem:    { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: 30, backgroundColor: '#2D3748' },
  statValue:   { fontSize: 18, fontWeight: '800', color: '#D4AF37', marginBottom: 3 },
  statLabel:   { fontSize: 10, color: '#8A92A6' },
});

export default ShareUsScreen;