import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StatusBar,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import ApiService from '../api/ApiService';

function LoginScreen({ navigation }) {
  const [email, setEmail]               = useState('');
  const [password, setPassword]         = useState('');
  const [loading, setLoading]           = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Authentication Required', 'Please enter both Email and Password');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Invalid Format', 'Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      const response = await ApiService.login(email, password);

      if (response.success) {
        navigation.replace('Home');
      } else {
        Alert.alert('Authentication Failed', response.message || 'Invalid credentials. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'An error occurred. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecovery = () => {
    Alert.alert('Credentials Recovery', 'Contact your system administrator for credentials recovery');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A1120" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>

            {/* Header */}
            <Text style={styles.headerText}>EXECUTIVE SALES SUITE</Text>

            {/* Logo Section */}
            <View style={styles.logoSection}>
              <View style={styles.logoContainer}>
                <Icon name="car-sport-outline" size={44} color="#D4AF37" />
              </View>
              <Text style={styles.welcomeText}>Welcome Back</Text>
              <View style={styles.divider} />
              <Text style={styles.subtitle}>
                Authenticate to manage your luxury vehicle{'\n'}inventory and client portfolio.
              </Text>
            </View>

            {/* Form Section */}
            <View style={styles.formSection}>

              {/* Email */}
              <Text style={styles.label}>EMAIL ADDRESS</Text>
              <View style={styles.inputContainer}>
                <Icon name="mail-outline" size={18} color="#8B7355" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email address"
                  placeholderTextColor="#4A5568"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />
              </View>

              {/* Password */}
              <Text style={styles.label}>PASSWORD</Text>
              <View style={styles.inputContainer}>
                <Icon name="lock-closed-outline" size={18} color="#8B7355" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#4A5568"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  editable={!loading}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Icon
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color="#8B7355"
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.recoveryLink}
                onPress={handleRecovery}
                disabled={loading}
              >
                <Text style={styles.recoveryText}>Forgot Password?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.loginButton, loading && styles.loginButtonDisabled]}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#0A1120" />
                ) : (
                  <View style={styles.loginButtonInner}>
                    <Icon name="shield-checkmark-outline" size={18} color="#0A1120" style={styles.loginButtonIcon} />
                    <Text style={styles.loginButtonText}>LOGIN</Text>
                  </View>
                )}
              </TouchableOpacity>

            </View>

            {/* Tagline */}
            <View style={styles.taglineContainer}>
              <Text style={styles.taglineText}>"Where Luxury Meets Performance"</Text>
              <Text style={styles.taglineSubtext}>Elevating the art of automotive excellence</Text>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>SECURE ENVIRONMENT V4.1.0-LUX</Text>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A1120',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 20,
  },
  headerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8B7355',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 40,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 24,
    backgroundColor: '#1A2332',
    borderWidth: 2,
    borderColor: '#8B7355',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  welcomeText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  divider: {
    width: 60,
    height: 3,
    backgroundColor: '#D4AF37',
    borderRadius: 2,
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 14,
    color: '#8A92A6',
    textAlign: 'center',
    lineHeight: 22,
  },
  formSection: {
    marginBottom: 30,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8B7355',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F1825',
    borderWidth: 1,
    borderColor: '#2D3748',
    borderRadius: 12,
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 15,
    color: '#4A90E2',
    fontWeight: '500',
  },
  recoveryLink: {
    alignSelf: 'flex-end',
    marginBottom: 32,
  },
  recoveryText: {
    fontSize: 13,
    color: '#D4AF37',
    fontWeight: '600',
  },
  loginButton: {
    backgroundColor: '#E8D7A3',
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loginButtonIcon: {
    marginRight: 8,
  },
  loginButtonText: {
    color: '#0A1120',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  taglineContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#1A2332',
  },
  taglineText: {
    fontSize: 16,
    color: '#D4AF37',
    fontWeight: '600',
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: 8,
  },
  taglineSubtext: {
    fontSize: 12,
    color: '#8A92A6',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 10,
  },
  footerText: {
    fontSize: 10,
    color: '#4A5568',
    letterSpacing: 1,
    fontWeight: '600',
  },
});

export default LoginScreen;