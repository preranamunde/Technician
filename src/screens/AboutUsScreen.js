import React, { Component } from 'react';
import {
  View, Text, StyleSheet, StatusBar,
  TouchableOpacity, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const STATS = [
  { label: 'Years Active', value: '8+' },
  { label: 'Clients',      value: '1,200+' },
  { label: 'GPS Devices',  value: '15K+' },
  { label: 'Countries',    value: '12' },
];

const TEAM = [
  { id: '1', name: 'Robert Kim',    role: 'CEO & Founder',       icon: 'account-tie' },
  { id: '2', name: 'Angela Brooks', role: 'Head of Operations',  icon: 'account-cog' },
  { id: '3', name: 'Dev Patel',     role: 'CTO',                 icon: 'laptop' },
  { id: '4', name: 'Sara Novak',    role: 'Sales Director',      icon: 'chart-line' },
];

const VALUES = [
  { icon: 'shield-check',   label: 'Security First',  desc: 'End-to-end encrypted data with enterprise-grade protection.' },
  { icon: 'lightning-bolt', label: 'Real-Time Speed', desc: 'Sub-second GPS updates so you\'re always in the loop.' },
  { icon: 'handshake',      label: 'Client Success',  desc: 'Dedicated support from onboarding to every milestone.' },
];

class AboutUsScreen extends Component {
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
            <Text style={styles.headerTitle}>About Us</Text>
          </View>
          <View style={styles.headerRight} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

          {/* Brand Hero */}
          <View style={styles.brandHero}>
            <View style={styles.brandLogo}>
              <Icon name="car-connected" size={40} color="#0A1120" />
            </View>
            <Text style={styles.brandName}>YourApp Inc.</Text>
            <Text style={styles.brandTagline}>Intelligent Fleet Management Solutions</Text>
            <View style={styles.heroDivider} />
            <Text style={styles.brandDesc}>
              Since 2017, we've been powering smarter, safer fleets for businesses worldwide with cutting-edge GPS technology and real-time analytics.
            </Text>
          </View>

          {/* Stats */}
          <View style={styles.statsGrid}>
            {STATS.map((s, i) => (
              <View key={i} style={styles.statCard}>
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>

          {/* Our Values */}
          <View style={styles.sectionLabel}>
            <Text style={styles.sectionLabelText}>OUR VALUES</Text>
          </View>

          {VALUES.map((v, i) => (
            <View key={i} style={styles.valueCard}>
              <View style={styles.valueIcon}>
                <Icon name={v.icon} size={24} color="#D4AF37" />
              </View>
              <View style={styles.valueText}>
                <Text style={styles.valueLabel}>{v.label}</Text>
                <Text style={styles.valueDesc}>{v.desc}</Text>
              </View>
            </View>
          ))}

          {/* Team */}
          <View style={[styles.sectionLabel, { marginTop: 8 }]}>
            <Text style={styles.sectionLabelText}>LEADERSHIP TEAM</Text>
          </View>

          <View style={styles.teamGrid}>
            {TEAM.map((member) => (
              <View key={member.id} style={styles.teamCard}>
                <View style={styles.teamAvatar}>
                  <Icon name={member.icon} size={28} color="#D4AF37" />
                </View>
                <Text style={styles.teamName}>{member.name}</Text>
                <Text style={styles.teamRole}>{member.role}</Text>
              </View>
            ))}
          </View>

          {/* Version footer */}
          <View style={styles.versionBox}>
            <Text style={styles.versionText}>Version 4.1.0-LUX  •  © 2025 YourApp Inc.</Text>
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

  brandHero: {
    alignItems: 'center', margin: 20,
    backgroundColor: '#D4AF37', borderRadius: 24, padding: 28,
  },
  brandLogo: {
    width: 76, height: 76, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 14,
  },
  brandName:    { fontSize: 22, fontWeight: '800', color: '#0A1120', marginBottom: 4 },
  brandTagline: { fontSize: 13, color: '#0A1120', opacity: 0.7, marginBottom: 14 },
  heroDivider:  { width: 40, height: 2, backgroundColor: 'rgba(10,17,32,0.3)', borderRadius: 1, marginBottom: 14 },
  brandDesc:    { fontSize: 13, color: '#0A1120', opacity: 0.75, textAlign: 'center', lineHeight: 20 },

  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 20, gap: 12, marginBottom: 24,
  },
  statCard: {
    flex: 1, minWidth: '43%', backgroundColor: '#0F1825',
    borderRadius: 16, borderWidth: 1, borderColor: '#2D3748',
    padding: 18, alignItems: 'center',
  },
  statValue: { fontSize: 26, fontWeight: '800', color: '#D4AF37', marginBottom: 4 },
  statLabel: { fontSize: 11, color: '#8A92A6', letterSpacing: 0.5 },

  sectionLabel:     { paddingHorizontal: 20, marginBottom: 12 },
  sectionLabelText: { fontSize: 11, fontWeight: '700', color: '#4A5568', letterSpacing: 1.5 },

  valueCard: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: '#0F1825', borderRadius: 16,
    borderWidth: 1, borderColor: '#2D3748',
    marginHorizontal: 20, marginBottom: 10, padding: 16, gap: 14,
  },
  valueIcon: {
    width: 48, height: 48, borderRadius: 12,
    backgroundColor: '#1A2332', borderWidth: 1, borderColor: '#8B7355',
    justifyContent: 'center', alignItems: 'center',
  },
  valueText:  { flex: 1 },
  valueLabel: { fontSize: 14, fontWeight: '700', color: '#FFFFFF', marginBottom: 4 },
  valueDesc:  { fontSize: 12, color: '#8A92A6', lineHeight: 18 },

  teamGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 20, gap: 12, marginBottom: 24,
  },
  teamCard: {
    flex: 1, minWidth: '43%', backgroundColor: '#0F1825',
    borderRadius: 16, borderWidth: 1, borderColor: '#2D3748',
    padding: 16, alignItems: 'center',
  },
  teamAvatar: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: '#1A2332', borderWidth: 2, borderColor: '#D4AF37',
    justifyContent: 'center', alignItems: 'center', marginBottom: 10,
  },
  teamName: { fontSize: 13, fontWeight: '700', color: '#FFFFFF', marginBottom: 3, textAlign: 'center' },
  teamRole: { fontSize: 11, color: '#8A92A6', textAlign: 'center' },

  versionBox:  { alignItems: 'center', paddingVertical: 20 },
  versionText: { fontSize: 11, color: '#4A5568' },
});

export default AboutUsScreen;