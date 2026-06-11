import React, { Component } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STATUS_KEY = 'update_status_result'; // AsyncStorage key

class UpdateStatusScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      comment: '',
      submitting: false,
      selectedStatus: null, // 'pass' | 'failed'
    };
  }

  handleStatusSelect = (status) => {
    this.setState({ selectedStatus: status });
  };

  handleSubmit = async () => {
    const { comment, selectedStatus } = this.state;

    if (!comment.trim()) {
      Alert.alert('Validation', 'Please enter a comment before submitting.');
      return;
    }
    if (!selectedStatus) {
      Alert.alert('Validation', 'Please select Pass or Failed.');
      return;
    }

    this.setState({ submitting: true });

    try {
      // Save the status to AsyncStorage
      await AsyncStorage.setItem(
        STATUS_KEY,
        JSON.stringify({ status: selectedStatus, comment, date: new Date().toISOString() })
      );

      this.setState({ submitting: false });

      if (selectedStatus === 'pass') {
        Alert.alert(
          'Success',
          'Status marked as Passed! This card will no longer appear on the dashboard.',
          [
            {
              text: 'OK',
              onPress: () => this.props.navigation.goBack(),
            },
          ]
        );
      } else {
        Alert.alert(
          'Noted',
          'Status marked as Failed. You can update it again from the dashboard.',
          [
            {
              text: 'OK',
              onPress: () => this.props.navigation.goBack(),
            },
          ]
        );
      }
    } catch (e) {
      this.setState({ submitting: false });
      Alert.alert('Error', 'Failed to save status. Please try again.');
    }
  };

  render() {
    const { navigation } = this.props;
    const { comment, selectedStatus, submitting } = this.state;

    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <StatusBar barStyle="light-content" backgroundColor="#0A1628" />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Icon name="arrow-left" size={22} color="#D4A574" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Update Status</Text>
          <View style={styles.headerRight} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Icon Banner */}
          <View style={styles.bannerContainer}>
            <View style={styles.bannerIcon}>
              <Icon name="clipboard-check-outline" size={48} color="#0A1628" />
            </View>
            <Text style={styles.bannerTitle}>Update GPS Device Installation Status</Text>
            <Text style={styles.bannerSubtitle}>
              After completing the demo with the client, please record the installation note and mark the status as Success or Error. This information will be used for billing processing.
            </Text>
          </View>

          {/* Comment Input */}
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>
              <Icon name="comment-text-outline" size={16} color="#D4A574" />
              {'  '}Installation Note
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="Enter your comment here..."
              placeholderTextColor="#4A5568"
              value={comment}
              onChangeText={(text) => this.setState({ comment: text })}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>

          {/* Status Selection */}
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>
              <Icon name="check-circle-outline" size={16} color="#D4A574" />
              {'  '}Status
            </Text>
            <View style={styles.statusRow}>
              {/* Pass Button */}
              <TouchableOpacity
                style={[
                  styles.statusButton,
                  styles.passButton,
                  selectedStatus === 'pass' && styles.passButtonActive,
                ]}
                onPress={() => this.handleStatusSelect('pass')}
                activeOpacity={0.8}
              >
                <Icon
                  name="check-circle"
                  size={26}
                  color={selectedStatus === 'pass' ? '#FFFFFF' : '#4ADE80'}
                />
                <Text
                  style={[
                    styles.statusButtonText,
                    selectedStatus === 'pass' && styles.statusButtonTextActive,
                  ]}
                >
                  Pass
                </Text>
                {selectedStatus === 'pass' && (
                  <View style={styles.selectedBadge}>
                    <Icon name="check" size={12} color="#FFFFFF" />
                  </View>
                )}
              </TouchableOpacity>

              {/* Failed Button */}
              <TouchableOpacity
                style={[
                  styles.statusButton,
                  styles.failedButton,
                  selectedStatus === 'failed' && styles.failedButtonActive,
                ]}
                onPress={() => this.handleStatusSelect('failed')}
                activeOpacity={0.8}
              >
                <Icon
                  name="close-circle"
                  size={26}
                  color={selectedStatus === 'failed' ? '#FFFFFF' : '#DC2626'}
                />
                <Text
                  style={[
                    styles.statusButtonText,
                    selectedStatus === 'failed' && styles.statusButtonTextActive,
                  ]}
                >
                  Failed
                </Text>
                {selectedStatus === 'failed' && (
                  <View style={[styles.selectedBadge, { backgroundColor: '#DC2626' }]}>
                    <Icon name="check" size={12} color="#FFFFFF" />
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              (!comment.trim() || !selectedStatus) && styles.submitButtonDisabled,
            ]}
            onPress={this.handleSubmit}
            activeOpacity={0.8}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#0A1628" size="small" />
            ) : (
              <>
                <Icon name="send" size={20} color="#0A1628" style={{ marginRight: 8 }} />
                <Text style={styles.submitButtonText}>Submit Status</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A1628' },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 40 },

  // ─── Header ───────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1E3A5F',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#152238',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E3A5F',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerRight: { width: 44 },

  // ─── Banner ───────────────────────────────────
  bannerContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 24,
  },
  bannerIcon: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: '#D4A574',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    elevation: 8,
    shadowColor: '#D4A574',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  bannerSubtitle: {
    fontSize: 14,
    color: '#8B92A8',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 16,
  },

  // ─── Card ─────────────────────────────────────
  card: {
    backgroundColor: '#152238',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1E3A5F',
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D4A574',
    marginBottom: 12,
    letterSpacing: 0.3,
  },

  // ─── Text Input ───────────────────────────────
  textInput: {
    backgroundColor: '#0D1F3C',
    borderRadius: 14,
    padding: 16,
    fontSize: 15,
    color: '#FFFFFF',
    minHeight: 120,
    borderWidth: 1,
    borderColor: '#1E3A5F',
    lineHeight: 22,
  },

  // ─── Status Row ───────────────────────────────
  statusRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statusButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
    borderWidth: 2,
    position: 'relative',
  },
  passButton: {
    backgroundColor: 'rgba(74, 222, 128, 0.08)',
    borderColor: '#4ADE80',
  },
  passButtonActive: {
    backgroundColor: '#4ADE80',
    borderColor: '#4ADE80',
  },
  failedButton: {
    backgroundColor: 'rgba(220, 38, 38, 0.08)',
    borderColor: '#DC2626',
  },
  failedButtonActive: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  statusButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#CBD5E0',
  },
  statusButtonTextActive: {
    color: '#FFFFFF',
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#22C55E',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ─── Submit Button ────────────────────────────
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D4A574',
    borderRadius: 20,
    paddingVertical: 18,
    marginHorizontal: 20,
    marginTop: 8,
    elevation: 6,
    shadowColor: '#D4A574',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0A1628',
  },
});

export default UpdateStatusScreen;