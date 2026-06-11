import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Hardcoded profile data
const PROFILE_DATA = {
  name:        'Rajesh Kumar',
  role:        'Sales Executive',
  email:       'rajesh.kumar@dealership.com',
  mobile:      '+91 98765 43210',
  employeeId:  'EMP-2024-0042',
  department:  'Luxury Vehicle Sales',
  location:    'Mumbai, Maharashtra',
  joinedDate:  '15 March 2021',
  vehiclesSold: 142,
  clientsManaged: 38,
  gpsAssigned: 27,
};

function ProfileScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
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
          <Text style={styles.headerTitle}>My Profile</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>👤</Text>
          </View>
          <Text style={styles.profileName}>{PROFILE_DATA.name}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>{PROFILE_DATA.role}</Text>
          </View>
          <Text style={styles.profileDept}>{PROFILE_DATA.department}</Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{PROFILE_DATA.vehiclesSold}</Text>
            <Text style={styles.statLabel}>Vehicles{'\n'}Sold</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{PROFILE_DATA.clientsManaged}</Text>
            <Text style={styles.statLabel}>Clients{'\n'}Managed</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{PROFILE_DATA.gpsAssigned}</Text>
            <Text style={styles.statLabel}>GPS{'\n'}Assigned</Text>
          </View>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoCardLabel}>PERSONAL INFORMATION</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
              <Text style={styles.infoIcon}>🪪</Text>
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Employee ID</Text>
              <Text style={styles.infoValue}>{PROFILE_DATA.employeeId}</Text>
            </View>
          </View>

          <View style={styles.infoRowDivider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
              <Text style={styles.infoIcon}>📧</Text>
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{PROFILE_DATA.email}</Text>
            </View>
          </View>

          <View style={styles.infoRowDivider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
              <Text style={styles.infoIcon}>📱</Text>
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Mobile</Text>
              <Text style={styles.infoValue}>{PROFILE_DATA.mobile}</Text>
            </View>
          </View>

          <View style={styles.infoRowDivider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
              <Text style={styles.infoIcon}>📍</Text>
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Location</Text>
              <Text style={styles.infoValue}>{PROFILE_DATA.location}</Text>
            </View>
          </View>

          <View style={styles.infoRowDivider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
              <Text style={styles.infoIcon}>📅</Text>
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Joined Date</Text>
              <Text style={styles.infoValue}>{PROFILE_DATA.joinedDate}</Text>
            </View>
          </View>

        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() => navigation.replace('Login')}
          activeOpacity={0.85}
        >
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>SECURE ENVIRONMENT V4.1.0-LUX</Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#0A1120' },
  scrollContent: { paddingBottom: 40 },

  // Header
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
  headerSpacer: { width: 44 },

  // Avatar
  avatarSection: { alignItems: 'center', paddingVertical: 32 },
  avatarCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#1A2332',
    borderWidth: 3, borderColor: '#D4AF37',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 16,
  },
  avatarText:   { fontSize: 48 },
  profileName:  { fontSize: 24, fontWeight: '700', color: '#FFFFFF', marginBottom: 8 },
  roleBadge: {
    backgroundColor: '#D4AF37', borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 5, marginBottom: 8,
  },
  roleBadgeText: { fontSize: 12, fontWeight: '700', color: '#0A1120' },
  profileDept:   { fontSize: 13, color: '#8A92A6' },

  // Stats
  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 20, marginBottom: 20,
    backgroundColor: '#0F1825', borderRadius: 20,
    borderWidth: 1, borderColor: '#2D3748',
    paddingVertical: 20,
  },
  statCard:    { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: 40, backgroundColor: '#2D3748' },
  statValue:   { fontSize: 26, fontWeight: '800', color: '#D4AF37', marginBottom: 4 },
  statLabel:   { fontSize: 11, color: '#8A92A6', textAlign: 'center', lineHeight: 16 },

  // Info Card
  infoCard: {
    marginHorizontal: 20, backgroundColor: '#0F1825',
    borderRadius: 20, padding: 20, marginBottom: 20,
    borderWidth: 1, borderColor: '#2D3748',
  },
  infoCardLabel: {
    fontSize: 11, fontWeight: '700', color: '#4A5568',
    letterSpacing: 1.2, marginBottom: 16,
  },
  infoRow:        { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  infoRowDivider: { height: 1, backgroundColor: '#1A2332' },
  infoIconWrap: {
    width: 38, height: 38, borderRadius: 10,
    backgroundColor: '#1A2332', borderWidth: 1, borderColor: '#2D3748',
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  infoIcon:    { fontSize: 18 },
  infoContent: { flex: 1 },
  infoLabel:   { fontSize: 11, color: '#4A5568', fontWeight: '600', marginBottom: 3 },
  infoValue:   { fontSize: 14, color: '#FFFFFF', fontWeight: '500' },

  // Logout
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginHorizontal: 20, backgroundColor: '#1A2332',
    borderRadius: 14, paddingVertical: 16, gap: 8,
    borderWidth: 1, borderColor: '#E53E3E', marginBottom: 30,
  },
  logoutIcon: { fontSize: 18 },
  logoutText: { fontSize: 16, fontWeight: '700', color: '#E53E3E' },

  // Footer
  footer:     { alignItems: 'center' },
  footerText: { fontSize: 10, color: '#4A5568', letterSpacing: 1, fontWeight: '600' },
});

export default ProfileScreen;