import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// ── Existing Screens ──────────────────────────────────────────────────────────
import LoginScreen          from '../screens/LoginScreen';
import HomeScreen           from '../screens/HomeScreen';
import AssignGpsScreen      from '../screens/AssignGpsScreen';
import LiveTrackingScreen   from '../screens/LiveTrackingScreen';
import ClientVehiclesScreen from '../screens/ClientVehiclesScreen';
import MapTrackingScreen    from '../screens/MapTrackingScreen';
import ProfileScreen        from '../screens/ProfileScreen';
import AddVehicleScreen     from '../screens/AddVehicleScreen';
import UpdateStatusScreen   from '../screens/UpdateStatusScreen';

// ── Drawer Screens ────────────────────────────────────────────────────────────
import ClientFeedbackScreen from '../screens/ClientFeedbackScreen';
import ContactUsScreen      from '../screens/ContactUsScreen';
import AboutUsScreen        from '../screens/AboutUsScreen';
import ShareUsScreen        from '../screens/ShareUsScreen';
import RateUsScreen         from '../screens/RateUsScreen';
import ClientIssuesScreen from '../screens/ClientIssuesScreen';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{ headerShown: false }}
      >
        {/* ── Auth ── */}
        <Stack.Screen name="Login"          component={LoginScreen} />

        {/* ── Main ── */}
        <Stack.Screen name="Home"           component={HomeScreen} />

        {/*
          "Dashboard" is an alias that navigates back to HomeScreen.
          When the drawer taps "Dashboard", navigateToScreen('Dashboard')
          is called — this screen immediately goes back to Home.
          Alternatively you can just map route='Dashboard' to HomeScreen directly.
        */}
        <Stack.Screen
          name="Dashboard"
          component={HomeScreen}          // reuse HomeScreen component
          options={{ animation: 'none' }} // no slide animation — feels like tab switch
        />

        {/* ── Feature Screens ── */}
        <Stack.Screen name="AssignGps"      component={AssignGpsScreen} />
        <Stack.Screen name="AddVehicle"     component={AddVehicleScreen} />
        <Stack.Screen name="LiveTracking"   component={LiveTrackingScreen} />
        <Stack.Screen name="ClientVehicles" component={ClientVehiclesScreen} />
        <Stack.Screen name="MapTracking"    component={MapTrackingScreen} />
        <Stack.Screen name="Profile"        component={ProfileScreen} />
        <Stack.Screen name="UpdateStatus"   component={UpdateStatusScreen} />

        {/* ── Drawer Screens ── */}
        <Stack.Screen name="ClientFeedback" component={ClientFeedbackScreen} />
        <Stack.Screen name="ClientIssues"   component={ClientIssuesScreen} />
        <Stack.Screen name="ContactUs"      component={ContactUsScreen} />
        <Stack.Screen name="AboutUs"        component={AboutUsScreen} />
        <Stack.Screen name="ShareUs"        component={ShareUsScreen} />
        <Stack.Screen name="RateUs"         component={RateUsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default AppNavigator;