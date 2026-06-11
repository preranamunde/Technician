import React, { Component } from 'react';
import {
  View, Text, StyleSheet, StatusBar,
  TouchableOpacity, ScrollView, Linking, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const CONTACT_ITEMS = [
  {
    id: '1', label: 'Phone', value: '+1 (800) 555-0192',
    icon: 'phone', action: 'tel:+18005550192', color: '#4ADE80',
  },
  {
    id: '2', label: 'Email', value: 'support@yourapp.com',
    icon: 'email', action: 'mailto:support@yourapp.com', color: '#60A5FA',
  },
  {
    id: '3', label: 'WhatsApp', value: '+1 (800) 555-0193',
    icon: 'whatsapp', action: 'whatsapp://send?phone=+18005550193', color: '#4ADE80',
  },
  {
    id: '4', label: 'Website', value: 'www.yourapp.com',
    icon: 'web', action: 'https://www.yourapp.com', color: '#D4AF37',
  },
];

const OFFICES = [
  {
    id: '1', city: 'New York', address: '350 Fifth Avenue, Suite 4200\nNew York, NY 10118',
    hours: 'Mon–Fri: 9 AM – 6 PM EST',
  },
  {
    id: '2', city: 'Los Angeles', address: '10100 Santa Monica Blvd, 23rd Floor\nLos Angeles, CA 90067',
    hours: 'Mon–Fri: 9 AM – 6 PM PST',
  },
];

class ContactUsScreen extends Component {
  handlePress = (action) => {
    Linking.canOpenURL(action).then((supported) => {
      if (supported) Linking.openURL(action);
      else Alert.alert('Error', 'Cannot open this link on your device.');
    });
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
            <Text style={styles.headerTitle}>Contact Us</Text>
          </View>
          <View style={styles.headerRight} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

          {/* Hero */}
          <View style={styles.hero}>
            <View style={styles.heroIcon}>
              <Icon name="headset" size={36} color="#0A1120" />
            </View>
            <Text style={styles.heroTitle}>We're Here to Help</Text>
            <Text style={styles.heroSubtitle}>Our support team is available 24/7 for urgent issues.</Text>
          </View>

          {/* Contact Methods */}
          <View style={styles.sectionLabel}>
            <Text style={styles.sectionLabelText}>GET IN TOUCH</Text>
          </View>

          {CONTACT_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.contactCard}
              onPress={() => this.handlePress(item.action)}
              activeOpacity={0.8}
            >
              <View style={[styles.contactIcon, { borderColor: item.color }]}>
                <Icon name={item.icon} size={24} color={item.color} />
              </View>
              <View style={styles.contactText}>
                <Text style={styles.contactLabel}>{item.label}</Text>
                <Text style={styles.contactValue}>{item.value}</Text>
              </View>
              <Icon name="chevron-right" size={20} color="#4A5568" />
            </TouchableOpacity>
          ))}

          {/* Office Locations */}
          <View style={[styles.sectionLabel, { marginTop: 8 }]}>
            <Text style={styles.sectionLabelText}>OUR OFFICES</Text>
          </View>

          {OFFICES.map((office) => (
            <View key={office.id} style={styles.officeCard}>
              <View style={styles.officeTitleRow}>
                <Icon name="office-building" size={18} color="#D4AF37" />
                <Text style={styles.officeCity}>{office.city}</Text>
              </View>
              <Text style={styles.officeAddress}>{office.address}</Text>
              <View style={styles.officeHoursRow}>
                <Icon name="clock-outline" size={13} color="#4A5568" />
                <Text style={styles.officeHours}>{office.hours}</Text>
              </View>
            </View>
          ))}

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
  heroSubtitle: { fontSize: 13, color: '#0A1120', opacity: 0.75, textAlign: 'center' },

  sectionLabel:     { paddingHorizontal: 20, marginBottom: 12 },
  sectionLabelText: { fontSize: 11, fontWeight: '700', color: '#4A5568', letterSpacing: 1.5 },

  contactCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0F1825', borderRadius: 16,
    borderWidth: 1, borderColor: '#2D3748',
    marginHorizontal: 20, marginBottom: 10, padding: 16,
  },
  contactIcon: {
    width: 50, height: 50, borderRadius: 14,
    backgroundColor: '#1A2332', borderWidth: 1,
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  contactText:  { flex: 1 },
  contactLabel: { fontSize: 11, fontWeight: '700', color: '#4A5568', letterSpacing: 0.8, marginBottom: 3 },
  contactValue: { fontSize: 14, fontWeight: '600', color: '#FFFFFF' },

  officeCard: {
    backgroundColor: '#0F1825', borderRadius: 16,
    borderWidth: 1, borderColor: '#2D3748',
    marginHorizontal: 20, marginBottom: 10, padding: 16,
  },
  officeTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  officeCity:     { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  officeAddress:  { fontSize: 13, color: '#8A92A6', lineHeight: 20, marginBottom: 8 },
  officeHoursRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  officeHours:    { fontSize: 12, color: '#4A5568' },
});

export default ContactUsScreen;