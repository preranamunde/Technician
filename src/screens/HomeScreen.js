import React, { Component } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  Modal,
  Animated,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');
const DRAWER_WIDTH = 280;

const drawerItems = [
  { label: 'Dashboard',       icon: 'view-dashboard-outline', route: 'Dashboard'      },
  { label: 'Client Feedback', icon: 'message-text-outline',   route: 'ClientFeedback' },
  { label: 'Client Issues',   icon: 'bug-outline',            route: 'ClientIssues'   },
  { label: 'Contact Us',      icon: 'phone-outline',          route: 'ContactUs'      },
  { label: 'About Us',        icon: 'information-outline',    route: 'AboutUs'        },
  { label: 'Share Us',        icon: 'share-variant-outline',  route: 'ShareUs'        },
  { label: 'Rate Us',         icon: 'star-outline',           route: 'RateUs'         },
];

class HomeScreen extends Component {
  constructor(props) {
    super(props);
    this.state = { drawerVisible: false };
    this.slideAnim = new Animated.Value(-DRAWER_WIDTH);
  }

  toggleDrawer = () => {
    const { drawerVisible } = this.state;
    if (!drawerVisible) {
      this.setState({ drawerVisible: true }, () => {
        Animated.timing(this.slideAnim, {
          toValue: 0, duration: 300, useNativeDriver: true,
        }).start();
      });
    } else {
      Animated.timing(this.slideAnim, {
        toValue: -DRAWER_WIDTH, duration: 250, useNativeDriver: true,
      }).start(() => this.setState({ drawerVisible: false }));
    }
  };

  handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        onPress: () => {
          this.toggleDrawer();
          this.props.navigation.replace('Login');
        },
      },
    ]);
  };

  navigateToScreen = (route) => {
    this.toggleDrawer();
    this.props.navigation.navigate(route);
  };

  stats = {
    thisWeek: 12,
    thisMonth: 47,
    total: 214,
  };

  menuItems = [
    {
      id: 1,
      title: 'Demo Live Tracking',
      subtitle: 'Track vehicles in real-time',
      icon: 'map-marker-radius-outline',
      screen: 'LiveTracking',
    },
  ];

  render() {
    const { navigation } = this.props;
    const { drawerVisible } = this.state;

    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <StatusBar barStyle="light-content" backgroundColor="#0A1120" />

        {/* ── Drawer Modal ── */}
        <Modal
          visible={drawerVisible}
          transparent
          animationType="none"
          onRequestClose={this.toggleDrawer}
        >
          <View style={styles.modalOverlay}>
            <TouchableOpacity
              style={styles.overlayTouchable}
              activeOpacity={1}
              onPress={this.toggleDrawer}
            />
            <Animated.View
              style={[styles.drawerContainer, { transform: [{ translateX: this.slideAnim }] }]}
            >
              <ScrollView showsVerticalScrollIndicator={false}>

                {/* Profile */}
                <TouchableOpacity
                  style={styles.profileSection}
                  onPress={() => this.navigateToScreen('Profile')}
                  activeOpacity={0.8}
                >
                  <View style={styles.avatarCircle}>
                    <Icon name="account" size={40} color="#0A1120" />
                  </View>
                  <Text style={styles.profileName}>John Anderson</Text>
                  <Text style={styles.profileRole}>Sales Representative</Text>
                  <View style={styles.viewProfileHint}>
                    <Text style={styles.viewProfileText}>View Profile</Text>
                    <Icon name="chevron-right" size={14} color="#D4AF37" />
                  </View>
                  <View style={styles.divider} />
                </TouchableOpacity>

                {/* Nav Items */}
                <View style={styles.navSection}>
                  {drawerItems.map((item) => (
                    <TouchableOpacity
                      key={item.route}
                      style={styles.navItem}
                      onPress={() => this.navigateToScreen(item.route)}
                      activeOpacity={0.75}
                    >
                      <View style={[
                        styles.navIconWrap,
                        item.route === 'ClientIssues' && styles.navIconWrapRed,
                      ]}>
                        <Icon
                          name={item.icon}
                          size={22}
                          color={item.route === 'ClientIssues' ? '#ef4444' : '#D4AF37'}
                        />
                      </View>
                      <Text style={[
                        styles.navLabel,
                        item.route === 'ClientIssues' && styles.navLabelRed,
                      ]}>
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Logout */}
                <View style={styles.logoutSection}>
                  <View style={styles.divider} />
                  <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={this.handleLogout}
                    activeOpacity={0.8}
                  >
                    <View style={styles.logoutIconWrap}>
                      <Icon name="logout" size={22} color="#DC2626" />
                    </View>
                    <Text style={styles.logoutLabel}>Logout</Text>
                  </TouchableOpacity>
                </View>

                {/* Version */}
                <View style={styles.versionFooter}>
                  <View style={styles.versionDivider} />
                  <Text style={styles.versionText}>Version 4.1.0-LUX</Text>
                  <Text style={styles.versionSub}>© 2025 YourApp Inc.</Text>
                </View>

              </ScrollView>
            </Animated.View>
          </View>
        </Modal>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >

          {/* ── Top Navigation Bar ── */}
          <View style={styles.navbar}>
            <TouchableOpacity
              style={styles.menuButton}
              onPress={this.toggleDrawer}
              activeOpacity={0.8}
            >
              <Icon name="menu" size={24} color="#D4AF37" />
            </TouchableOpacity>

            <View style={styles.navbarCenter}>
              <Text style={styles.navbarBrand}>EXECUTIVE SALES SUITE</Text>
              <Text style={styles.navbarVersion}>v4.1.0-LUX</Text>
            </View>

            <TouchableOpacity
              style={styles.profileBtn}
              onPress={() => navigation.navigate('Profile')}
              activeOpacity={0.8}
            >
              <Icon name="account" size={22} color="#D4AF37" />
              <View style={styles.profileOnlineDot} />
            </TouchableOpacity>
          </View>

          {/* ── Hero Header ── */}
          <View style={styles.heroHeader}>
            <View style={styles.heroLeft}>
              <Text style={styles.heroGreeting}>Good Day 👋</Text>
              <Text style={styles.heroTitle}>Dashboard</Text>
              <View style={styles.heroDivider} />
              <Text style={styles.heroSubtitle}>Select an option to continue</Text>
            </View>
            <View style={styles.heroIconWrap}>
              <Icon name="car" size={38} color="#D4AF37" />
            </View>
          </View>

          {/* ── Stats Strip ── */}
          <View style={styles.statsStrip}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>This Week</Text>
              <Text style={styles.statValue}>{this.stats.thisWeek}</Text>
              <Text style={styles.statSubLabel}>vehicles</Text>
            </View>
            <View style={styles.statStripDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>This Month</Text>
              <Text style={styles.statValue}>{this.stats.thisMonth}</Text>
              <Text style={styles.statSubLabel}>vehicles</Text>
            </View>
            <View style={styles.statStripDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Total</Text>
              <Text style={styles.statValue}>{this.stats.total}</Text>
              <Text style={styles.statSubLabel}>vehicles</Text>
            </View>
          </View>

          {/* ── Section Label ── */}
          <View style={styles.sectionLabel}>
            <Text style={styles.sectionLabelText}>QUICK ACCESS</Text>
          </View>

          {/* ── Menu Cards ── */}
          <View style={styles.cardsContainer}>
            {this.menuItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.card}
                onPress={() => navigation.navigate(item.screen)}
                activeOpacity={0.75}
              >
                <View style={styles.iconBox}>
                  <Icon name={item.icon} size={26} color="#D4AF37" />
                </View>
                <View style={styles.cardTextContainer}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
                </View>
                <View style={styles.arrowBox}>
                  <Icon name="chevron-right" size={20} color="#D4AF37" />
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* ── Footer ── */}
          <View style={styles.footer}>
            <View style={styles.footerDot} />
            <Text style={styles.footerText}>SECURE ENVIRONMENT V4.1.0-LUX</Text>
            <View style={styles.footerDot} />
          </View>

        </ScrollView>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#0A1120' },
  scrollView:    { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 30 },

  // ── Drawer ──
  modalOverlay:     { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', flexDirection: 'row' },
  overlayTouchable: { flex: 1 },
  drawerContainer: {
    width: DRAWER_WIDTH, height: '100%', backgroundColor: '#0D1A2E',
    position: 'absolute', left: 0, top: 0, bottom: 0,
    elevation: 16, shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  profileSection:  { alignItems: 'center', paddingTop: 52, paddingBottom: 8, paddingHorizontal: 20 },
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: '#D4AF37',
    justifyContent: 'center', alignItems: 'center', marginBottom: 14, elevation: 8,
  },
  profileName:     { fontSize: 18, fontWeight: '700', color: '#FFFFFF', marginBottom: 4 },
  profileRole:     { fontSize: 13, color: '#8A92A6', marginBottom: 10 },
  viewProfileHint: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 20 },
  viewProfileText: { fontSize: 12, fontWeight: '600', color: '#D4AF37', letterSpacing: 0.4 },
  divider:         { width: '100%', height: 1, backgroundColor: '#1E3A5F', marginBottom: 8 },
  navSection:      { paddingHorizontal: 14, paddingTop: 8 },
  navItem: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 14,
    paddingVertical: 12, paddingHorizontal: 12, marginBottom: 4,
  },
  navIconWrap: {
    width: 40, height: 40, borderRadius: 10, backgroundColor: '#152238',
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  navIconWrapRed: { backgroundColor: 'rgba(239,68,68,0.12)' },
  navLabel:       { fontSize: 15, fontWeight: '600', color: '#CBD5E0', flex: 1 },
  navLabelRed:    { color: '#ef4444' },
  logoutSection:  { paddingHorizontal: 14, paddingTop: 8, marginTop: 8 },
  logoutButton: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 14,
    paddingVertical: 12, paddingHorizontal: 12, marginTop: 8,
    backgroundColor: 'rgba(220,38,38,0.08)', borderWidth: 1, borderColor: 'rgba(220,38,38,0.25)',
  },
  logoutIconWrap: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: 'rgba(220,38,38,0.12)',
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  logoutLabel:    { fontSize: 15, fontWeight: '600', color: '#DC2626' },
  versionFooter:  { paddingBottom: 28, paddingTop: 12, alignItems: 'center' },
  versionDivider: { width: '80%', height: 1, backgroundColor: '#1E3A5F', marginBottom: 12 },
  versionText:    { fontSize: 12, fontWeight: '600', color: '#4A5568' },
  versionSub:     { fontSize: 11, color: '#2D3748', marginTop: 2 },

  // ── Navbar ──
  navbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: '#1A2332',
  },
  menuButton: {
    width: 44, height: 44, borderRadius: 12, backgroundColor: '#1A2332',
    borderWidth: 1, borderColor: '#2D3748',
    justifyContent: 'center', alignItems: 'center',
  },
  navbarCenter:  { flex: 1, alignItems: 'center' },
  navbarBrand:   { fontSize: 11, fontWeight: '700', color: '#8B7355', letterSpacing: 2 },
  navbarVersion: { fontSize: 10, color: '#4A5568', marginTop: 2, letterSpacing: 1 },
  profileBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#1A2332',
    borderWidth: 2, borderColor: '#D4AF37',
    justifyContent: 'center', alignItems: 'center',
  },
  profileOnlineDot: {
    position: 'absolute', bottom: 1, right: 1,
    width: 10, height: 10, borderRadius: 5, backgroundColor: '#4ADE80',
    borderWidth: 2, borderColor: '#0A1120',
  },

  // ── Hero ──
  heroHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 24, paddingTop: 28, paddingBottom: 24,
  },
  heroLeft:     { flex: 1 },
  heroGreeting: { fontSize: 13, color: '#8A92A6', marginBottom: 6, letterSpacing: 0.3 },
  heroTitle:    { fontSize: 36, fontWeight: '800', color: '#FFFFFF', marginBottom: 10, letterSpacing: -0.5 },
  heroDivider:  { width: 50, height: 3, backgroundColor: '#D4AF37', borderRadius: 2, marginBottom: 10 },
  heroSubtitle: { fontSize: 13, color: '#8A92A6', letterSpacing: 0.3 },
  heroIconWrap: {
    width: 80, height: 80, borderRadius: 24, backgroundColor: '#0F1825',
    borderWidth: 2, borderColor: '#2D3748',
    justifyContent: 'center', alignItems: 'center', marginLeft: 16,
  },

  // ── Stats Strip ──
  statsStrip: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 24, marginBottom: 28,
    backgroundColor: '#0F1825', borderRadius: 16,
    borderWidth: 1, borderColor: '#2D3748', paddingVertical: 14,
  },
  statItem:         { flex: 1, alignItems: 'center' },
  statStripDivider: { width: 1, height: 32, backgroundColor: '#2D3748' },
  statValue:        { fontSize: 18, fontWeight: '800', color: '#D4AF37', marginBottom: 3 },
  statLabel:        { fontSize: 11, color: '#8A92A6', letterSpacing: 0.3, marginBottom: 4 },
  statSubLabel:     { fontSize: 10, color: '#4A5568', letterSpacing: 0.5, marginTop: 2 },

  // ── Section Label ──
  sectionLabel:     { paddingHorizontal: 24, marginBottom: 12 },
  sectionLabelText: { fontSize: 11, fontWeight: '700', color: '#4A5568', letterSpacing: 1.5 },

  // ── Cards ──
  cardsContainer: { gap: 12, paddingHorizontal: 24 },
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0F1825', borderWidth: 1, borderColor: '#2D3748',
    borderRadius: 16, padding: 18,
    shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 4,
  },
  iconBox: {
    width: 56, height: 56, borderRadius: 14, backgroundColor: '#1A2332',
    borderWidth: 1, borderColor: '#8B7355',
    justifyContent: 'center', alignItems: 'center', marginRight: 16,
  },
  cardTextContainer: { flex: 1 },
  cardTitle:    { fontSize: 15, fontWeight: '700', color: '#FFFFFF', marginBottom: 4, letterSpacing: 0.2 },
  cardSubtitle: { fontSize: 12, color: '#8A92A6', lineHeight: 18 },
  arrowBox: {
    width: 32, height: 32, borderRadius: 8, backgroundColor: '#1A2332',
    borderWidth: 1, borderColor: '#D4AF37',
    justifyContent: 'center', alignItems: 'center', marginLeft: 12,
  },

  // ── Footer ──
  footer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, marginTop: 36, paddingBottom: 10,
  },
  footerDot:  { width: 4, height: 4, borderRadius: 2, backgroundColor: '#4A5568' },
  footerText: { fontSize: 10, color: '#4A5568', letterSpacing: 1, fontWeight: '600' },
});

export default HomeScreen;