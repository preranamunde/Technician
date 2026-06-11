import React, { Component } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Linking,
  ActivityIndicator,
  Platform,
  Animated,
  Share,
  Alert,
} from 'react-native';
import { WebView } from 'react-native-webview';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const DEFAULT_LAT = 19.0760;
const DEFAULT_LNG = 72.8777;

class MapTrackingScreen extends Component {
  constructor(props) {
    super(props);

    const { client, vehicle } = props.route?.params || {};

    this.state = {
      client,
      vehicle,
      latitude:   DEFAULT_LAT,
      longitude:  DEFAULT_LNG,
      webLoading: true,
      mapType:    'street',
    };

    this.webViewRef = React.createRef();
    this.pulseAnim  = new Animated.Value(0);
  }

  componentDidMount() {
    Animated.loop(
      Animated.sequence([
        Animated.timing(this.pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(this.pulseAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
      ])
    ).start();
  }

  // ─── helpers ────────────────────────────────────────────────────────────
  injectJS = (code) =>
    this.webViewRef.current?.injectJavaScript(`(function(){try{${code}}catch(e){}})();`);

  getMapHTML = () => {
    const { latitude: lat, longitude: lng, mapType } = this.state;
    const tileUrl = mapType === 'satellite'
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
      : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const attribution = mapType === 'satellite' ? '© Esri' : '© OSM';

    return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  *{margin:0;padding:0;box-sizing:border-box;}
  html,body,#map{width:100%;height:100%;}
  .pulse{width:26px;height:26px;border-radius:50%;background:rgba(212,165,116,0.3);
    animation:p 1.5s infinite;position:absolute;top:-4px;left:-4px;}
  @keyframes p{0%{transform:scale(1);opacity:.9;}100%{transform:scale(2.6);opacity:0;}}
</style>
</head><body><div id="map"></div><script>
var streetLayer=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OSM'});
var satLayer=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'© Esri'});
var map=L.map('map',{zoomControl:false}).setView([${lat},${lng}],15);
streetLayer.addTo(map);
var currentLayer='street';

var vIcon=L.divIcon({
  html:'<div style="position:relative;width:24px;height:24px;">'
      +'<div class="pulse"></div>'
      +'<div style="background:#D4A574;width:18px;height:18px;border-radius:50%;'
      +'border:3px solid #fff;box-shadow:0 2px 12px rgba(212,165,116,.75);'
      +'position:relative;z-index:2;"></div></div>',
  iconSize:[24,24],iconAnchor:[12,12],className:''
});
L.marker([${lat},${lng}],{icon:vIcon}).addTo(map);

function switchTileLayer(type){
  if(type==='satellite'&&currentLayer!=='satellite'){map.removeLayer(streetLayer);satLayer.addTo(map);currentLayer='satellite';}
  else if(type==='street'&&currentLayer!=='street'){map.removeLayer(satLayer);streetLayer.addTo(map);currentLayer='street';}
}
window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(JSON.stringify({type:'mapLoaded'}));
</script></body></html>`;
  };

  toggleMapType = () => {
    const next = this.state.mapType === 'street' ? 'satellite' : 'street';
    this.setState({ mapType: next });
    this.injectJS(`switchTileLayer('${next}');`);
  };

  openInBrowser = () => {
    const { latitude, longitude } = this.state;
    Linking.openURL(
      `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}&zoom=16`
    );
  };

  handleShare = async () => {
    const { vehicle } = this.state;
    try {
      await Share.share({
        message: `🚗 ${vehicle?.registration_number || vehicle?.name || 'Vehicle'}\n📍 https://www.openstreetmap.org/?mlat=${this.state.latitude}&mlon=${this.state.longitude}&zoom=16`,
        title: vehicle?.registration_number || 'Vehicle Location',
      });
    } catch (_) {}
  };

  handleCall = () => {
    const { vehicle } = this.state;
    Linking.openURL(`tel:${vehicle?.driverPhone}`)
      .catch(() => Alert.alert('Error', 'Unable to make a call.'));
  };

  handleWhatsApp = () => {
    const { vehicle } = this.state;
    const phone = (vehicle?.driverPhone || '').replace(/\D/g, '');
    Linking.openURL(`whatsapp://send?phone=91${phone}`)
      .catch(() => Alert.alert('WhatsApp not installed'));
  };

  onWebMsg = (e) => {
    try {
      const d = JSON.parse(e.nativeEvent.data);
      if (d.type === 'mapLoaded') this.setState({ webLoading: false });
    } catch {}
  };

  render() {
    const { navigation }                    = this.props;
    const { client, vehicle, webLoading, mapType } = this.state;

    const pulseOpacity = this.pulseAnim.interpolate({
      inputRange: [0, 1], outputRange: [1, 0.35],
    });

    const regNum     = vehicle?.registration_number || vehicle?.plate || '--';
    const driver     = vehicle?.driver || 'N/A';
    const clientName = client?.entityName || client?.name || 'N/A';

    return (
      <View style={s.root}>
        <StatusBar barStyle="light-content" backgroundColor="#0A1628" />

        {/* ── Header ── */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.hBtn}>
            <Icon name="arrow-left" size={22} color="#D4A574" />
          </TouchableOpacity>

          <View style={s.hMid}>
            <Text style={s.hName}>{vehicle?.name || vehicle?.registration_number || 'Vehicle'}</Text>
            <View style={s.hStatusRow}>
              <View style={[s.hDot, { backgroundColor: '#4ADE80' }]} />
              <Text style={s.hStatusTxt}>Map Tracking</Text>
            </View>
          </View>

          <View style={s.hRight}>
            <Text style={s.regPill}>{regNum}</Text>
            {clientName !== 'N/A' && (
              <Text style={s.clientLbl} numberOfLines={1}>{clientName}</Text>
            )}
          </View>
        </View>

        {/* ── Stats Pills ── */}
        <View style={s.pillsRow}>
          {[
            { icon: 'map-marker',          val: 'Live Location', color: '#D4A574' },
            { icon: 'account',             val: clientName,      color: '#60A5FA' },
            { icon: 'car',                 val: regNum,          color: '#4ADE80' },
            { icon: 'clock-check-outline', val: 'Now',           color: '#f59e0b' },
          ].map((p, i) => (
            <View key={i} style={s.pill}>
              <Icon name={p.icon} size={11} color={p.color} />
              <Text style={[s.pillTxt, { color: p.color }]} numberOfLines={1}>{p.val}</Text>
            </View>
          ))}
        </View>

        {/* ── Map ── */}
        <View style={{ flex: 1 }}>
          {webLoading && (
            <View style={s.mapLoader}>
              <ActivityIndicator size="large" color="#D4A574" />
              <Text style={s.mapLoaderText}>Loading map...</Text>
            </View>
          )}

          <WebView
            ref={this.webViewRef}
            source={{ html: this.getMapHTML() }}
            style={{ flex: 1 }}
            onMessage={this.onWebMsg}
            javaScriptEnabled
            domStorageEnabled
            scrollEnabled={false}
            bounces={false}
          />

          {/* Legend */}
          <View style={s.legendBox}>
            <View style={s.legendRow}>
              <View style={s.legendSolid} />
              <Text style={s.legendTxt}>Map Track</Text>
            </View>
          </View>

          {/* Live badge */}
          <Animated.View style={[s.badge, { backgroundColor: '#4ADE80', opacity: pulseOpacity }]}>
            <Icon name="map-marker-radius" size={13} color="#0A1628" />
            <Text style={[s.badgeTxt, { color: '#0A1628' }]}>LIVE</Text>
          </Animated.View>

          {/* Map controls */}
          <View style={s.mapControls}>
            <TouchableOpacity style={s.mapBtn} onPress={this.openInBrowser} activeOpacity={0.85}>
              <Icon name="crosshairs-gps" size={18} color="#D4A574" />
            </TouchableOpacity>

            <TouchableOpacity style={s.mapBtn} onPress={this.openInBrowser} activeOpacity={0.85}>
              <Icon name="car-search" size={18} color="#D4A574" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[s.mapBtn, mapType === 'satellite' && s.mapBtnActive]}
              onPress={this.toggleMapType}
              activeOpacity={0.85}
            >
              <Icon
                name={mapType === 'satellite' ? 'layers' : 'layers-outline'}
                size={18}
                color={mapType === 'satellite' ? '#0A1628' : '#D4A574'}
              />
            </TouchableOpacity>

            {/* Update Status — green clipboard, same as LiveTrackingScreen */}
            <TouchableOpacity
              style={[s.mapBtn, s.mapBtnGreen]}
              onPress={() => navigation.navigate('UpdateStatus', { vehicle, client })}
              activeOpacity={0.85}
            >
              <Icon name="clipboard-check-outline" size={18} color="#4ADE80" />
            </TouchableOpacity>

            {/* Zoom */}
            <View style={s.zoomGroup}>
              <TouchableOpacity style={s.zoomBtn} onPress={() => this.injectJS('map.zoomIn();')}>
                <Icon name="plus" size={18} color="#D4A574" />
              </TouchableOpacity>
              <View style={s.zoomDiv} />
              <TouchableOpacity style={s.zoomBtn} onPress={() => this.injectJS('map.zoomOut();')}>
                <Icon name="minus" size={18} color="#D4A574" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ── Bottom Bar ── */}
        <View style={s.bottomBar}>

          {/* Contact pills */}
          <View style={s.contactPillsRow}>
            <TouchableOpacity
              style={[s.contactPill, { backgroundColor: 'rgba(74,222,128,0.1)', borderColor: 'rgba(74,222,128,0.25)' }]}
              onPress={this.handleWhatsApp}
              activeOpacity={0.75}
            >
              <Icon name="whatsapp" size={13} color="#4ADE80" />
              <Text style={[s.contactPillTxt, { color: '#4ADE80' }]}>WhatsApp</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[s.contactPill, { backgroundColor: 'rgba(212,165,116,0.1)', borderColor: 'rgba(212,165,116,0.25)' }]}
              onPress={this.handleCall}
              activeOpacity={0.75}
            >
              <Icon name="phone" size={13} color="#D4A574" />
              <Text style={[s.contactPillTxt, { color: '#D4A574' }]}>Call</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[s.contactPill, { backgroundColor: 'rgba(96,165,250,0.1)', borderColor: 'rgba(96,165,250,0.25)' }]}
              onPress={this.handleShare}
              activeOpacity={0.75}
            >
              <Icon name="share-variant-outline" size={13} color="#60A5FA" />
              <Text style={[s.contactPillTxt, { color: '#60A5FA' }]}>Share</Text>
            </TouchableOpacity>
          </View>

          {/* Mini stats — Reg | Updated | Driver */}
          <View style={s.miniStats}>
            {[
              { icon: 'card-account-details', lbl: 'Regn.',   val: regNum },
              { icon: 'clock-outline',        lbl: 'Updated', val: 'Now'  },
              { icon: 'account',              lbl: 'Driver',  val: driver },
            ].map((item, i, arr) => (
              <React.Fragment key={item.lbl}>
                <View style={s.miniItem}>
                  <View style={s.miniIconRow}>
                    <View style={s.miniIconWrap}>
                      <Icon name={item.icon} size={12} color="#D4A574" />
                    </View>
                    <Text style={s.miniLbl}>{item.lbl}</Text>
                  </View>
                  <Text style={s.miniVal} numberOfLines={1}>{item.val}</Text>
                </View>
                {i < arr.length - 1 && <View style={s.miniDiv} />}
              </React.Fragment>
            ))}
          </View>

          {/* Client card — mirrors routeCard */}
          <View style={s.routeCard}>
            <View style={s.routeIconWrap}>
              <Icon name="account-circle" size={18} color="#D4A574" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.routeName} numberOfLines={1}>{clientName}</Text>
              <Text style={s.routeSub}>Client</Text>
            </View>
            <TouchableOpacity style={s.shareIconWrap} onPress={this.handleShare} activeOpacity={0.75}>
              <Icon name="share-variant" size={15} color="#D4A574" />
            </TouchableOpacity>
          </View>

          {/* Live info box — mirrors infoBox */}
          <View style={[s.infoBox, { borderLeftColor: '#4ADE80', backgroundColor: 'rgba(74,222,128,0.08)' }]}>
            <Icon name="map-marker-radius" size={13} color="#4ADE80" />
            <Text style={[s.infoTxt, { color: '#4ADE80' }]} numberOfLines={1}>
              Tracking active · Use controls to zoom or switch layers
            </Text>
          </View>

          {/* Footer */}
          <View style={s.playRow}>
            <View style={s.playIconWrap}>
              <Icon name="map-marker-radius" size={16} color="#0A1628" />
            </View>
            <Text style={s.playLbl}>Map Tracking</Text>
            <View style={[s.playDot, { backgroundColor: '#4ADE80' }]} />
            <Text style={s.playStatus}>LIVE</Text>
          </View>

        </View>
      </View>
    );
  }
}

// ── Styles — copied 1:1 from LiveTrackingScreen ───────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A1628' },

  header: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#0A1628',
    paddingHorizontal: 14, paddingVertical: 10,
    paddingTop: Platform.OS === 'ios' ? 52 : 40,
    borderBottomWidth: 1, borderBottomColor: '#1E3A5F',
  },
  hBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: '#152238', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#1E3A5F',
  },
  hMid:       { flex: 1, marginLeft: 10 },
  hName:      { fontSize: 16, fontWeight: '800', color: '#fff', letterSpacing: 0.2 },
  hStatusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  hDot:       { width: 7, height: 7, borderRadius: 4, marginRight: 5 },
  hStatusTxt: { fontSize: 11, color: '#8B92A8', fontWeight: '600' },
  hRight:     { marginLeft: 8, alignItems: 'flex-end', gap: 3 },
  regPill: {
    backgroundColor: 'rgba(212,165,116,0.15)', color: '#D4A574',
    fontSize: 11, fontWeight: '800',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(212,165,116,0.3)', overflow: 'hidden',
  },
  clientLbl: { fontSize: 10, color: '#8B92A8', fontWeight: '500', maxWidth: 100 },

  pillsRow: {
    flexDirection: 'row', gap: 6, paddingHorizontal: 14, paddingVertical: 10,
    backgroundColor: '#0A1628', borderBottomWidth: 1, borderBottomColor: '#1E3A5F',
  },
  pill: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 4, paddingHorizontal: 4, paddingVertical: 7,
    backgroundColor: '#152238', borderRadius: 10, borderWidth: 1, borderColor: '#1E3A5F',
  },
  pillTxt: { fontSize: 10, fontWeight: '800' },

  mapLoader: {
    position: 'absolute', zIndex: 10,
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: '#0A1628',
    justifyContent: 'center', alignItems: 'center', gap: 12,
  },
  mapLoaderText: { fontSize: 14, color: '#8B92A8' },

  legendBox: {
    position: 'absolute', top: 10, left: 12,
    backgroundColor: 'rgba(10,22,40,0.92)', borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 7,
    borderWidth: 1, borderColor: '#1E3A5F', elevation: 5,
  },
  legendRow:   { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendSolid: { width: 20, height: 3, backgroundColor: '#D4A574', borderRadius: 2 },
  legendTxt:   { fontSize: 10, color: '#8B92A8', fontWeight: '600' },

  badge: {
    position: 'absolute', top: 60, left: 12,
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 18, elevation: 5,
  },
  badgeTxt: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },

  mapControls: { position: 'absolute', right: 12, top: 10, gap: 8, alignItems: 'center' },
  mapBtn: {
    width: 42, height: 42, borderRadius: 12,
    backgroundColor: '#152238', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#1E3A5F', elevation: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, shadowRadius: 5,
  },
  mapBtnActive: { backgroundColor: '#D4A574', borderColor: '#D4A574' },
  mapBtnGreen:  { borderColor: 'rgba(74,222,128,0.4)' },
  zoomGroup: {
    backgroundColor: '#152238', borderRadius: 12, overflow: 'hidden',
    borderWidth: 1, borderColor: '#1E3A5F', elevation: 4,
  },
  zoomBtn: { width: 42, height: 42, justifyContent: 'center', alignItems: 'center' },
  zoomDiv: { height: 1, backgroundColor: '#1E3A5F', marginHorizontal: 8 },

  bottomBar: {
    backgroundColor: '#0D1F3C', paddingHorizontal: 16, paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 14,
    borderTopWidth: 1, borderTopColor: '#1E3A5F',
    elevation: 12, shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 }, shadowOpacity: 0.3, shadowRadius: 8,
  },

  contactPillsRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  contactPill: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 5, paddingVertical: 9, borderRadius: 20, borderWidth: 1,
  },
  contactPillTxt: { fontSize: 12, fontWeight: '700' },

  miniStats: {
    flexDirection: 'row', backgroundColor: '#152238',
    borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12,
    marginBottom: 10, borderWidth: 1, borderColor: '#1E3A5F',
  },
  miniItem:    { flex: 1, alignItems: 'center', gap: 4 },
  miniDiv:     { width: 1, backgroundColor: '#1E3A5F', marginVertical: 2 },
  miniIconRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  miniIconWrap: {
    width: 20, height: 20, borderRadius: 6,
    backgroundColor: 'rgba(212,165,116,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  miniLbl: { fontSize: 9, color: '#8B92A8', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.3 },
  miniVal: { fontSize: 12, color: '#CBD5E0', fontWeight: '700', textAlign: 'center' },

  routeCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#152238', borderRadius: 12,
    paddingVertical: 10, paddingHorizontal: 12, marginBottom: 8,
    borderWidth: 1, borderColor: '#1E3A5F',
  },
  routeIconWrap: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(212,165,116,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  routeName: { fontSize: 12, color: '#CBD5E0', fontWeight: '700' },
  routeSub:  { fontSize: 10, color: '#8B92A8', marginTop: 1 },
  shareIconWrap: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: 'rgba(212,165,116,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },

  infoBox: {
    flexDirection: 'row', alignItems: 'center', gap: 7,
    borderRadius: 10, padding: 9, marginBottom: 8,
    borderLeftWidth: 3,
  },
  infoTxt: { flex: 1, fontSize: 12, fontWeight: '500' },

  playRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 6 },
  playIconWrap: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: '#D4A574', justifyContent: 'center', alignItems: 'center',
  },
  playLbl:    { flex: 1, fontSize: 13, color: '#CBD5E0', fontWeight: '700' },
  playDot:    { width: 8, height: 8, borderRadius: 4 },
  playStatus: { fontSize: 11, color: '#8B92A8', fontWeight: '800', letterSpacing: 0.8 },
});

export default MapTrackingScreen;