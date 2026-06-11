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
  Dimensions,
  Switch,
  Share,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import ApiService from '../api/ApiService';

const SCREEN_WIDTH   = Dimensions.get('window').width;
const OVERSPEED_LIMIT = 80;
const WS_URL          = 'wss://vlts-server.nutanteksolutions.cloud';

// ── helpers ──────────────────────────────────────────────────────────────────
const normStatus = (state) => {
  if (!state) return 'Idle';
  const u = state.toUpperCase();
  if (u === 'MOVING') return 'Moving';
  if (u === 'PARKED') return 'Parked';
  return 'Idle';
};

const unwrapApiArray = (raw) => {
  if (Array.isArray(raw))             return raw;
  if (Array.isArray(raw?.data))       return raw.data;
  if (Array.isArray(raw?.data?.data)) return raw.data.data;
  if (Array.isArray(raw?.vehicles))   return raw.vehicles;
  if (Array.isArray(raw?.result))     return raw.result;
  if (Array.isArray(raw?.results))    return raw.results;
  if (raw && typeof raw === 'object') {
    const firstArr = Object.values(raw).find(v => Array.isArray(v));
    if (firstArr) return firstArr;
  }
  return [];
};

// ══════════════════════════════════════════════════════════════
// THREE-DOT MENU
// ══════════════════════════════════════════════════════════════
const ThreeDotMenu = React.memo(({ vehicle, navigation }) => {
  const [visible, setVisible] = React.useState(false);

  const menuItems = [
    {
      icon: 'shield-account-outline', label: 'KYC', color: '#6366f1',
      onPress: () => { setVisible(false); navigation.navigate('VehicleKYC', { vehicle }); },
    },
    {
      icon: 'pencil-outline', label: 'Edit Vehicle', color: '#3477eb',
      onPress: () => { setVisible(false); Alert.alert('Edit Vehicle', 'Coming soon!'); },
    },
    {
      icon: 'bell-outline', label: 'Alerts', color: '#f59e0b',
      onPress: () => { setVisible(false); Alert.alert('Alerts', 'No active alerts.'); },
    },
    {
      icon: 'trash-can-outline', label: 'Remove', color: '#ef4444',
      onPress: () => {
        setVisible(false);
        Alert.alert('Remove Vehicle', 'Are you sure?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Remove', style: 'destructive', onPress: () => {} },
        ]);
      },
    },
  ];

  return (
    <>
      <TouchableOpacity
        style={cardStyles.threeDotBtn}
        onPress={() => setVisible(true)}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        activeOpacity={0.7}
      >
        <Icon name="dots-vertical" size={18} color="rgba(255,255,255,0.9)" />
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <TouchableOpacity style={cardStyles.menuOverlay} activeOpacity={1} onPress={() => setVisible(false)}>
          <View style={cardStyles.menuCard}>
            <View style={cardStyles.menuHeader}>
              <Icon name="truck" size={19} color={vehicle.cardColor} />
              <Text style={[cardStyles.menuVehicleName, { color: vehicle.cardColor }]}>{vehicle.name}</Text>
            </View>
            {menuItems.map((item, i) => (
              <TouchableOpacity
                key={item.label}
                style={[cardStyles.menuItem, i === menuItems.length - 1 && cardStyles.menuItemLast]}
                onPress={item.onPress}
                activeOpacity={0.7}
              >
                <View style={[cardStyles.menuItemIcon, { backgroundColor: item.color + '18' }]}>
                  <Icon name={item.icon} size={16} color={item.color} />
                </View>
                <Text style={[cardStyles.menuItemLabel,
                  { color: item.color === '#ef4444' ? '#ef4444' : '#CBD5E0' }]}>
                  {item.label}
                </Text>
                <Icon name="chevron-right" size={14} color="#cbd5e1" />
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
});

// ══════════════════════════════════════════════════════════════
// VEHICLE CARD
// ══════════════════════════════════════════════════════════════
const VehicleCard = React.memo(({ vehicle, ignitionOn, onToggleIgnition, navigation }) => {
  const isOverspeed = (vehicle.maxSpeed ?? 0) > vehicle.overspeedLimit;

  const goToMapTracking = () =>
    navigation.navigate('MapTracking', { vehicle });

  const statusPillBg =
    vehicle.status === 'Moving' ? 'rgba(22,163,74,0.85)'  :
    vehicle.status === 'Parked' ? 'rgba(217,119,6,0.85)'  :
                                  'rgba(99,102,241,0.85)';

  const handleWhatsApp = React.useCallback(() => {
    const phone = (vehicle.driverPhone || '').replace(/\D/g, '');
    Linking.openURL(`whatsapp://send?phone=91${phone}`)
      .catch(() => Alert.alert('WhatsApp not installed'));
  }, [vehicle.driverPhone]);

  const handleCall = React.useCallback(() => {
    Linking.openURL(`tel:${vehicle.driverPhone}`)
      .catch(() => Alert.alert('Error', 'Unable to make a call.'));
  }, [vehicle.driverPhone]);

  const handleShare = React.useCallback(async () => {
    try {
      await Share.share({
        message: `🚗 ${vehicle.name} · ${vehicle.status}\n📍 ${vehicle.location}\nDriver: ${vehicle.driver}`,
        title: vehicle.name,
      });
    } catch (_) {}
  }, [vehicle.name, vehicle.status, vehicle.location, vehicle.driver]);

  return (
    <View style={cardStyles.card}>

      {/* ── TOP BAND ── */}
      <LinearGradient
        colors={[vehicle.cardColor, vehicle.cardColor + 'cc']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={cardStyles.cardBand}
      >
        <View style={cardStyles.bandLeft}>
          <View style={cardStyles.truckIconWrap}>
            <Icon name="truck" size={19} color={vehicle.cardColor} />
          </View>
          <View>
            <Text style={cardStyles.bandRegNo}>{vehicle.name}</Text>
            <Text style={cardStyles.bandModel}>{vehicle.company}</Text>
          </View>
        </View>

        <View style={cardStyles.bandRight}>
          <View style={cardStyles.statusAndMenu}>
            <View style={[cardStyles.statusPill, { backgroundColor: statusPillBg }]}>
              <View style={cardStyles.statusPillDot} />
              <Text style={cardStyles.statusPillTxt}>{vehicle.status}</Text>
            </View>
            <ThreeDotMenu vehicle={vehicle} navigation={navigation} />
          </View>

          <View style={cardStyles.ignitionWrap}>
            <Switch
              value={ignitionOn}
              onValueChange={() => onToggleIgnition(vehicle.id)}
              trackColor={{ false: 'rgba(255,255,255,0.25)', true: '#bbf7d0' }}
              thumbColor={ignitionOn ? '#16a34a' : 'rgba(255,255,255,0.7)'}
              ios_backgroundColor="rgba(255,255,255,0.25)"
              style={cardStyles.ignSwitch}
            />
            <Text style={cardStyles.ignLabel}>Ignition</Text>
          </View>
        </View>
      </LinearGradient>

      {/* ── BODY (tap → MapTracking) ── */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={goToMapTracking}
        style={cardStyles.cardBody}
      >
        {/* Driver row */}
        <View style={cardStyles.driverRow}>
          <View style={[cardStyles.driverIconWrap, { backgroundColor: '#0D1F3C' }]}>
            <Icon name="account-tie" size={16} color="#D4A574" />
          </View>
          <View style={cardStyles.driverInfo}>
            <Text style={cardStyles.driverName}>{vehicle.driver}</Text>
          </View>
          <TouchableOpacity
            style={[cardStyles.contactBtn, { backgroundColor: 'rgba(22,163,74,0.12)', borderColor: 'rgba(22,163,74,0.35)' }]}
            onPress={handleWhatsApp} activeOpacity={0.7}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Icon name="whatsapp" size={15} color="#4ADE80" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[cardStyles.contactBtn, { backgroundColor: 'rgba(212,165,116,0.12)', borderColor: 'rgba(212,165,116,0.35)', marginLeft: 5 }]}
            onPress={handleCall} activeOpacity={0.7}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Icon name="phone" size={15} color="#D4A574" />
          </TouchableOpacity>
        </View>

        <View style={cardStyles.divider} />

        {/* ── STATS ROW (5 columns) ── */}
        <View style={cardStyles.statsRow}>

          <View style={cardStyles.statItem}>
            <Icon name="speedometer" size={13} color={vehicle.cardColor} />
            <Text style={cardStyles.statVal}>{vehicle.currentSpeed ?? 0} km/h</Text>
            <Text style={cardStyles.statLbl}>Current</Text>
          </View>
          <View style={cardStyles.statDivider} />

          <View style={cardStyles.statItem}>
            <Icon name="speedometer-medium" size={13}
              color={isOverspeed ? '#ef4444' : vehicle.cardColor} />
            <View style={cardStyles.maxSpeedRow}>
              <Text style={[cardStyles.statVal, isOverspeed && { color: '#ef4444' }]}>
                {vehicle.maxSpeed ?? 0} km/h
              </Text>
              {isOverspeed && (
                <View style={cardStyles.overspeedBadge}>
                  <Icon name="alert" size={7} color="#fff" />
                </View>
              )}
            </View>
            <Text style={[cardStyles.statLbl, isOverspeed && { color: '#ef4444' }]}>Max Speed</Text>
          </View>
          <View style={cardStyles.statDivider} />

          <View style={cardStyles.statItem}>
            <Icon name="gauge" size={13} color={vehicle.cardColor} />
            <Text style={cardStyles.statVal}>{vehicle.avgSpeed ?? 0} km/h</Text>
            <Text style={cardStyles.statLbl}>Avg Speed</Text>
          </View>
          <View style={cardStyles.statDivider} />

          <View style={cardStyles.statItem}>
            <Icon name="car-speed-limiter" size={14}
              color={isOverspeed && vehicle.overspeedCount > 0 ? '#ef4444' : '#94a3b8'} />
            <View style={cardStyles.countBadgeRow}>
              <Text style={[cardStyles.statVal,
                { color: isOverspeed && vehicle.overspeedCount > 0 ? '#ef4444' : '#94a3b8' }]}>
                {vehicle.overspeedCount ?? 0}
              </Text>
              {isOverspeed && vehicle.overspeedCount > 0 && <View style={cardStyles.redDotBadge} />}
            </View>
            <Text style={[cardStyles.statLbl,
              { color: isOverspeed && vehicle.overspeedCount > 0 ? '#ef4444' : '#94a3b8' }]}>
              Overspeed
            </Text>
            {isOverspeed && vehicle.overspeedCount > 0 && (
              <View style={cardStyles.overLimitPill}>
                <Text style={cardStyles.overLimitTxt}>{'>'}{vehicle.overspeedLimit}</Text>
              </View>
            )}
          </View>
          <View style={cardStyles.statDivider} />

          <View style={cardStyles.statItem}>
            <Icon name="map-marker-radius-outline" size={14}
              color={vehicle.geofenceCount > 0 ? '#f59e0b' : '#94a3b8'} />
            <View style={cardStyles.countBadgeRow}>
              <Text style={[cardStyles.statVal,
                { color: vehicle.geofenceCount > 0 ? '#f59e0b' : '#94a3b8' }]}>
                {vehicle.geofenceCount ?? 0}
              </Text>
              {vehicle.geofenceCount > 0 && <View style={cardStyles.amberDotBadge} />}
            </View>
            <Text style={[cardStyles.statLbl,
              { color: vehicle.geofenceCount > 0 ? '#f59e0b' : '#94a3b8' }]}>Geofence</Text>
            {vehicle.geofenceCount > 0 && (
              <View style={cardStyles.geofencePill}>
                <Text style={cardStyles.geofencePillTxt}>Alert</Text>
              </View>
            )}
          </View>
        </View>

        <View style={cardStyles.divider} />

        {/* ── SECONDARY STATS (4 columns) ── */}
        <View style={cardStyles.statsRowSecondary}>

          <View style={cardStyles.secStatItem}>
            <Icon name="map-marker-distance" size={12} color={vehicle.cardColor} />
            <Text style={cardStyles.secStatVal}>{vehicle.totalDistance ?? '0 km'}</Text>
            <Text style={cardStyles.secStatLbl}>Distance</Text>
          </View>
          <View style={cardStyles.statDivider} />

          <View style={cardStyles.secStatItem}>
            <Icon name="compass-outline" size={12} color="#64748B" />
            <Text style={[cardStyles.secStatVal, { color: '#64748B' }]}>
              {vehicle.direction != null ? `${vehicle.direction}°` : (vehicle.lastUpdate ?? '—')}
            </Text>
            <Text style={cardStyles.secStatLbl}>
              {vehicle.direction != null ? 'Direction' : 'Last Update'}
            </Text>
          </View>
          <View style={cardStyles.statDivider} />

          <View style={cardStyles.secStatItem}>
            <Icon name="clock-check-outline" size={12} color="#16a34a" />
            <Text style={[cardStyles.secStatVal, { color: '#16a34a' }]}>
              {vehicle.runTime ?? '0h 0m'}
            </Text>
            <Text style={cardStyles.secStatLbl}>Run Time</Text>
          </View>
          <View style={cardStyles.statDivider} />

          <View style={cardStyles.secStatItem}>
            <Icon name="clock-alert-outline" size={12} color="#f59e0b" />
            <Text style={[cardStyles.secStatVal, { color: '#f59e0b' }]}>
              {vehicle.idleTime ?? '0h 0m'}
            </Text>
            <Text style={cardStyles.secStatLbl}>Idle Time</Text>
          </View>
        </View>

        <View style={cardStyles.divider} />

        {/* Location */}
        <View style={cardStyles.locationRow}>
          <Icon name="map-marker-outline" size={12} color="#94a3b8" />
          <Text style={cardStyles.locationTxt} numberOfLines={3}>
            {vehicle.location || vehicle.description}
          </Text>
        </View>
      </TouchableOpacity>

      {/* ── ACTION BUTTONS ── */}
      <View style={cardStyles.actionsRow}>
        {[
          { icon: 'play-circle-outline',   label: 'Track Live',    onPress: goToMapTracking },
          { icon: 'map-clock-outline',      label: 'Route History', onPress: () => navigation.navigate('VehicleDetail', { vehicle }) },
          { icon: 'share-variant-outline',  label: 'Share',         onPress: handleShare },
          { icon: 'file-chart-outline',     label: 'Reports',       onPress: () => navigation.navigate('Reports', { vehicle }) },
        ].map((btn, i, arr) => (
          <React.Fragment key={btn.label}>
            <TouchableOpacity style={cardStyles.actionBtn} onPress={btn.onPress} activeOpacity={0.7}>
              <Icon name={btn.icon} size={17} color={vehicle.cardColor} />
              <Text style={[cardStyles.actionLbl, { color: vehicle.cardColor }]}>{btn.label}</Text>
            </TouchableOpacity>
            {i < arr.length - 1 && <View style={cardStyles.actionSep} />}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
});

// ══════════════════════════════════════════════════════════════
// MAIN SCREEN
// ══════════════════════════════════════════════════════════════
class LiveTrackingScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      vehicles:        [],
      ignitionMap:     {},
      vehiclesLoading: false,
    };

    this.fadeAnim    = new Animated.Value(0);
    this.wsRef       = null;
    this.vehiclesRef = [];
  }

  componentDidMount() {
    this.fetchVehicles();
  }

  componentWillUnmount() {
    this._closeWS();
  }

  // ── WebSocket ─────────────────────────────────────────────────
  _closeWS = () => {
    if (this.wsRef) {
      this.wsRef.onclose = null;
      this.wsRef.close();
      this.wsRef = null;
    }
  };

  connectWebSocket = () => {
    this._closeWS();
    const ws = new WebSocket(WS_URL);
    this.wsRef = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'subscribe' }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'live' || data.type === 'replay' || data.speed !== undefined) {
          this.setState(prevState => {
            const updated = prevState.vehicles.map(vehicle => {
              const matched =
                vehicle.vehicle_id?._id === data.vehicle_id ||
                vehicle.apiId           === data.vehicle_id;
              if (!matched) return vehicle;
              return {
                ...vehicle,
                currentSpeed:  data.speed         != null ? Number(data.speed)                         : vehicle.currentSpeed,
                maxSpeed:      data.max_speed      != null ? Number(data.max_speed)                     : vehicle.maxSpeed,
                avgSpeed:      data.avg_speed      != null ? Number(data.avg_speed)                     : vehicle.avgSpeed,
                totalDistance: data.total_distance != null
                                 ? `${parseFloat(data.total_distance).toFixed(1)} km`
                                 : vehicle.totalDistance,
                location:      data.position_name ?? vehicle.location,
                direction:     data.direction      != null ? data.direction                             : vehicle.direction,
                status:        data.state          ? normStatus(data.state)                             : vehicle.status,
                geofenceCount: data.geofence_status != null ? (data.geofence_status ? 1 : 0)           : vehicle.geofenceCount,
                geofenceAlert: data.geofence_status != null ? !!data.geofence_status                   : vehicle.geofenceAlert,
                lastUpdate:    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              };
            });
            this.vehiclesRef = updated;
            return { vehicles: updated };
          });
        }
      } catch (e) {
        console.warn('[WS] Parse error:', e.message);
      }
    };

    ws.onerror  = (e) => console.warn('[WS] Error:', e.message);
    ws.onclose  = () => { setTimeout(() => this.connectWebSocket(), 4000); };
  };

  // ── Transform API → vehicle objects ──────────────────────────
  transformVehicleData = (rawApiResponse) => {
    const apiVehicles        = unwrapApiArray(rawApiResponse);
    const hardcodedRunTimes  = ['4h 32m', '6h 10m', '2h 45m', '7h 05m', '3h 20m'];
    const hardcodedIdleTimes = ['1h 15m', '0h 40m', '2h 05m', '0h 55m', '1h 30m'];

    if (apiVehicles.length > 0) {
      console.log('🔍 RAW RECORD[0]:', JSON.stringify(apiVehicles[0], null, 2));
    }

    return apiVehicles.map((vehicle, index) => {
      const assignmentId = vehicle._id || vehicle.id || `generated-${index}`;
      const vehicleObjId = vehicle.vehicle_id?._id || assignmentId;

      const driverName =
        vehicle.driver_id?.driver_name ||
        vehicle.driver_id?.name        ||
        vehicle.driver_name            ||
        vehicle.driver                 ||
        null;

      console.log(`🚗 Vehicle[${index}]:`, vehicle.vehicle_id?.registration_number, '| Driver:', driverName);

      return {
        rawAssignment:      vehicle,
        vehicle_id:         vehicle.vehicle_id,
        id:                 assignmentId,
        apiId:              vehicleObjId,
        name:         vehicle.vehicle_id?.registration_number
                        || vehicle.registration_number
                        || vehicle.name
                        || `Vehicle ${index + 1}`,
        company:      vehicle.vehicle_id?.model
                        || vehicle.model
                        || vehicle.company
                        || 'Unknown Model',
        driver:       driverName || 'No Driver Assigned',
        driverPhone:  vehicle.driver_id?.mobile_number
                        || vehicle.driver_id?.phone
                        || vehicle.driver_phone
                        || vehicle.driverPhone
                        || '9999999999',
        status:       'Idle',
        location:     vehicle.vehicle_id?.last_location
                        || vehicle.last_location
                        || vehicle.location
                        || 'Location unavailable',
        statusColor:        '#6366f1',
        registrationNumber: vehicle.registration_number || '',
        originalApiId:      assignmentId,
        originalData:       vehicle,
        cardColor:          '#D4A574',
        currentSpeed:   0,
        maxSpeed:       0,
        avgSpeed:       0,
        overspeedLimit: OVERSPEED_LIMIT,
        overspeedCount: Math.floor(Math.random() * 8) + 1,
        geofenceCount:  Math.floor(Math.random() * 5),
        geofenceAlert:  false,
        totalDistance:  '0 km',
        lastUpdate:     '—',
        direction:      null,
        runTime:  hardcodedRunTimes[index  % hardcodedRunTimes.length],
        idleTime: hardcodedIdleTimes[index % hardcodedIdleTimes.length],
        description: vehicle.description || [
          'Commercial delivery truck for inter-city freight and logistics operations.',
          'Passenger vehicle for executive travel and daily office commutes.',
          'Heavy-duty tanker for bulk liquid transportation across state routes.',
          'Light goods vehicle for last-mile delivery in urban zones.',
          'Long-haul trailer on national highway freight corridors.',
        ][index % 5],
      };
    });
  };

  // ── Fetch vehicles directly ───────────────────────────────────
  fetchVehicles = async () => {
    this._closeWS();
    this.setState({ vehiclesLoading: true, vehicles: [], ignitionMap: {} });
    this.fadeAnim.setValue(0);
    try {
      const response = await ApiService.apiCall('/api/driverassignments', 'GET');
      if (response.success) {
        const list = this.transformVehicleData(response.data);
        const init = {};
        list.forEach(v => { init[v.id] = false; });
        this.vehiclesRef = list;
        this.setState({ vehicles: list, ignitionMap: init }, () => {
          Animated.timing(this.fadeAnim, {
            toValue: 1, duration: 380, useNativeDriver: true,
          }).start();
          this.connectWebSocket();
        });
      } else {
        Alert.alert('Error Loading Vehicles', response.message, [
          { text: 'Retry',  onPress: () => this.fetchVehicles() },
          { text: 'Cancel', style: 'cancel' },
        ]);
      }
    } catch (err) {
      Alert.alert('Error Loading Vehicles', err.message, [
        { text: 'Retry',  onPress: () => this.fetchVehicles() },
        { text: 'Cancel', style: 'cancel' },
      ]);
    } finally {
      this.setState({ vehiclesLoading: false });
    }
  };

  toggleIgnition = (vehicleId) => {
    this.setState(prev => ({
      ignitionMap: { ...prev.ignitionMap, [vehicleId]: !prev.ignitionMap[vehicleId] },
    }));
  };

  // ── Render: Vehicle Cards ─────────────────────────────────────
  renderVehicleCards = () => {
    const { vehicles, vehiclesLoading, ignitionMap } = this.state;

    if (vehiclesLoading) {
      return (
        <View style={styles.vehicleLoaderWrap}>
          <ActivityIndicator size="large" color="#D4A574" />
          <Text style={styles.vehicleLoaderText}>Fetching vehicles...</Text>
        </View>
      );
    }

    if (vehicles.length === 0) {
      return (
        <View style={styles.vehicleEmptyWrap}>
          <Icon name="car-off" size={40} color="#4A5568" />
          <Text style={styles.vehicleEmptyText}>No vehicles found</Text>
          <TouchableOpacity style={styles.vehicleRetryBtn} onPress={this.fetchVehicles}>
            <Icon name="refresh" size={16} color="#D4A574" />
            <Text style={styles.vehicleRetryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <Animated.View style={[styles.vehicleSection, { opacity: this.fadeAnim }]}>
        <View style={styles.vehicleSectionHeader}>
          <View style={styles.vehicleSectionTitleRow}>
            <Icon name="car-multiple" size={15} color="#D4A574" />
            <Text style={styles.vehicleSectionTitle}>VEHICLES</Text>
          </View>
          <Text style={styles.vehicleSectionSub}>{vehicles.length} registered</Text>
        </View>

        <View style={styles.cardList}>
          {vehicles.map((vehicle, index) => (
            <VehicleCard
              key={vehicle.id || String(index)}
              vehicle={vehicle}
              ignitionOn={ignitionMap[vehicle.id] ?? false}
              onToggleIgnition={this.toggleIgnition}
              navigation={this.props.navigation}
            />
          ))}
        </View>
      </Animated.View>
    );
  };

  render() {
    const { navigation } = this.props;

    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <StatusBar barStyle="light-content" backgroundColor="#0A1628" />

        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <Icon name="arrow-left" size={22} color="#D4A574" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Live Tracker</Text>
          <TouchableOpacity style={styles.refreshButton} onPress={this.fetchVehicles} activeOpacity={0.8}>
            <Icon name="refresh" size={20} color="#D4A574" />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {this.renderVehicleCards()}
        </ScrollView>
      </SafeAreaView>
    );
  }
}

// ══════════════════════════════════════════════════════════════
// CARD STYLES
// ══════════════════════════════════════════════════════════════
const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: '#152238', borderRadius: 14, overflow: 'hidden',
    borderWidth: 1, borderColor: '#1E3A5F',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 10, elevation: 6,
  },
  cardBand: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 12, paddingVertical: 8,
  },
  bandLeft:  { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  bandRight: { alignItems: 'flex-end', gap: 4 },
  truckIconWrap: {
    width: 34, height: 34, borderRadius: 9,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'center', alignItems: 'center',
  },
  bandRegNo: { fontSize: 14, fontWeight: '800', color: '#fff', letterSpacing: 0.3 },
  bandModel: { fontSize: 10, color: 'rgba(255,255,255,0.65)', fontWeight: '500', marginTop: 1 },
  statusAndMenu: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  statusPillDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: 'rgba(255,255,255,0.85)' },
  statusPillTxt: { fontSize: 10, color: '#fff', fontWeight: '700', letterSpacing: 0.3 },
  threeDotBtn: {
    width: 26, height: 26, justifyContent: 'center', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 13,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  menuOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center', alignItems: 'center', padding: 30,
  },
  menuCard: {
    backgroundColor: '#152238', borderRadius: 16, width: '80%', overflow: 'hidden',
    borderWidth: 1, borderColor: '#1E3A5F',
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45, shadowRadius: 20, elevation: 10,
  },
  menuHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 7,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: '#0D1F3C', borderBottomWidth: 1, borderBottomColor: '#1E3A5F',
  },
  menuVehicleName: { fontSize: 12, fontWeight: '800', letterSpacing: 0.2, color: '#CBD5E0' },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingVertical: 13,
    borderBottomWidth: 1, borderBottomColor: '#1E3A5F',
  },
  menuItemLast:  { borderBottomWidth: 0 },
  menuItemIcon:  { width: 32, height: 32, borderRadius: 9, justifyContent: 'center', alignItems: 'center' },
  menuItemLabel: { flex: 1, fontSize: 13.5, fontWeight: '600', color: '#CBD5E0' },
  ignitionWrap: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  ignSwitch:    { transform: [{ scaleX: 0.6 }, { scaleY: 0.6 }] },
  ignLabel:     { fontSize: 9, fontWeight: '800', letterSpacing: 0.4, color: 'rgba(255,255,255,0.65)' },
  cardBody:     { paddingTop: 10, paddingHorizontal: 12, backgroundColor: '#152238' },
  driverRow:      { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  driverIconWrap: { width: 34, height: 34, borderRadius: 9, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0D1F3C' },
  driverInfo:     { flex: 1 },
  driverName:     { fontSize: 12, color: '#CBD5E0', fontWeight: '700' },
  contactBtn: {
    width: 29, height: 29, borderRadius: 8,
    justifyContent: 'center', alignItems: 'center', borderWidth: 1.5,
  },
  divider:     { height: 1, backgroundColor: '#1E3A5F', marginBottom: 10 },
  statsRow:    { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  statItem:    { flex: 1, alignItems: 'center', gap: 2 },
  statDivider: { width: 1, height: 44, backgroundColor: '#1E3A5F', alignSelf: 'center' },
  statVal:     { fontSize: 10, fontWeight: '800', color: '#CBD5E0' },
  statLbl:     { fontSize: 7.5, color: '#8B92A8', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.3 },
  maxSpeedRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  overspeedBadge: {
    width: 12, height: 12, borderRadius: 6, backgroundColor: '#ef4444',
    justifyContent: 'center', alignItems: 'center',
  },
  countBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  redDotBadge:   { width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#ef4444' },
  amberDotBadge: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#f59e0b' },
  overLimitPill: {
    backgroundColor: 'rgba(239,68,68,0.15)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.4)',
    borderRadius: 7, paddingHorizontal: 3, paddingVertical: 1, marginTop: 1,
  },
  overLimitTxt: { fontSize: 6.5, color: '#ef4444', fontWeight: '800' },
  geofencePill: {
    backgroundColor: 'rgba(245,158,11,0.15)', borderWidth: 1, borderColor: 'rgba(245,158,11,0.4)',
    borderRadius: 7, paddingHorizontal: 3, paddingVertical: 1, marginTop: 1,
  },
  geofencePillTxt: { fontSize: 6.5, color: '#f59e0b', fontWeight: '800' },
  statsRowSecondary: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  secStatItem: { flex: 1, alignItems: 'center', gap: 2 },
  secStatVal:  { fontSize: 11, fontWeight: '700', color: '#CBD5E0' },
  secStatLbl:  { fontSize: 9.5, color: '#8B92A8', fontWeight: '500' },
  locationRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 5,
    backgroundColor: '#0D1F3C', borderRadius: 8, borderWidth: 1, borderColor: '#1E3A5F',
    paddingHorizontal: 9, paddingVertical: 6, marginBottom: 10,
  },
  locationTxt: { flex: 1, fontSize: 10.5, color: '#8B92A8', fontWeight: '500', lineHeight: 15 },
  actionsRow:  { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#1E3A5F', backgroundColor: '#0D1F3C' },
  actionBtn:   { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 9, gap: 3 },
  actionSep:   { width: 1, backgroundColor: '#1E3A5F', marginVertical: 7 },
  actionLbl:   { fontSize: 8.5, fontWeight: '700', letterSpacing: 0.2, textAlign: 'center' },
});

// ══════════════════════════════════════════════════════════════
// SCREEN STYLES
// ══════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#0A1628' },
  scrollContent: { paddingBottom: 48, paddingHorizontal: 14, paddingTop: 16 },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: '#1E3A5F',
  },
  backButton: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: '#152238', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#1E3A5F',
  },
  refreshButton: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: '#152238', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#1E3A5F',
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },

  vehicleSection:      { marginBottom: 8 },
  vehicleSectionHeader: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 14,
  },
  vehicleSectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  vehicleSectionTitle:    { fontSize: 11, fontWeight: '700', color: '#D4A574', letterSpacing: 1.4 },
  vehicleSectionSub:      { fontSize: 12, color: '#4A5568' },

  vehicleLoaderWrap: { alignItems: 'center', paddingVertical: 80, gap: 14 },
  vehicleLoaderText: { fontSize: 14, color: '#8B92A8' },

  vehicleEmptyWrap: {
    alignItems: 'center', paddingVertical: 60,
    backgroundColor: '#152238', borderRadius: 20,
    borderWidth: 1, borderColor: '#1E3A5F', gap: 10,
    marginTop: 20,
  },
  vehicleEmptyText: { fontSize: 15, color: '#8B92A8' },
  vehicleRetryBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 8, paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 8, borderWidth: 1, borderColor: '#D4A574',
  },
  vehicleRetryText: { fontSize: 13, fontWeight: '600', color: '#D4A574' },
  cardList: { gap: 12 },
});

export default LiveTrackingScreen;