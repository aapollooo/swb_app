import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import {
  TextInput,
  Button,
  Card,
  Title,
  Paragraph,
  Text,
  Snackbar,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { theme } from '../theme/theme';

export default function RegisterScreen() {
  const navigation = useNavigation();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarError, setSnackbarError] = useState(false);

  const validateForm = () => {
    if (!name.trim()) {
      setSnackbarMessage('Please enter your name');
      setSnackbarError(true);
      setSnackbarVisible(true);
      return false;
    }
    if (!email.trim()) {
      setSnackbarMessage('Please enter your email');
      setSnackbarError(true);
      setSnackbarVisible(true);
      return false;
    }
    if (!email.includes('@')) {
      setSnackbarMessage('Please enter a valid email address');
      setSnackbarError(true);
      setSnackbarVisible(true);
      return false;
    }
    if (!phone.trim()) {
      setSnackbarMessage('Please enter your phone number');
      setSnackbarError(true);
      setSnackbarVisible(true);
      return false;
    }
    if (!password.trim()) {
      setSnackbarMessage('Please enter a password');
      setSnackbarError(true);
      setSnackbarVisible(true);
      return false;
    }
    if (password.length < 6) {
      setSnackbarMessage('Password must be at least 6 characters');
      setSnackbarError(true);
      setSnackbarVisible(true);
      return false;
    }
    if (password !== confirmPassword) {
      setSnackbarMessage('Passwords do not match');
      setSnackbarError(true);
      setSnackbarVisible(true);
      return false;
    }
    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);

    const userData = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      role: 'customer', // All registered users are automatically customers
    };

    const result = await register(userData, password);

    if (result.success) {
      setSnackbarMessage('Registration successful!');
      setSnackbarError(false);
      setSnackbarVisible(true);
      // Navigation will be handled automatically by auth state change
    } else {
      setSnackbarMessage(result.error || 'Registration failed. Please try again.');
      setSnackbarError(true);
      setSnackbarVisible(true);
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.title}>Create Account</Title>
            <Paragraph style={styles.subtitle}>
              Sign up to get started
            </Paragraph>

            <TextInput
              label="Full Name *"
              value={name}
              onChangeText={setName}
              mode="outlined"
              autoCapitalize="words"
              style={styles.input}
              left={<TextInput.Icon icon="account" />}
            />

            <TextInput
              label="Email *"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              style={styles.input}
              left={<TextInput.Icon icon="email" />}
            />

            <TextInput
              label="Phone Number *"
              value={phone}
              onChangeText={setPhone}
              mode="outlined"
              keyboardType="phone-pad"
              style={styles.input}
              left={<TextInput.Icon icon="phone" />}
            />

            <TextInput
              label="Password *"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              secureTextEntry
              autoCapitalize="none"
              autoComplete="password-new"
              style={styles.input}
              left={<TextInput.Icon icon="lock" />}
            />

            <TextInput
              label="Confirm Password *"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              mode="outlined"
              secureTextEntry
              autoCapitalize="none"
              style={styles.input}
              left={<TextInput.Icon icon="lock-check" />}
            />

            <Button
              mode="contained"
              onPress={handleRegister}
              loading={loading}
              disabled={loading}
              style={styles.registerButton}
              contentStyle={styles.registerButtonContent}
            >
              Register
            </Button>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <Button
                mode="text"
                onPress={() => navigation.navigate('Login')}
                compact
                labelStyle={styles.linkText}
              >
                Login
              </Button>
            </View>

            <Button
              mode="text"
              onPress={() => navigation.navigate('Landing')}
              compact
              labelStyle={styles.backText}
            >
              ← Back to Home
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        style={snackbarError ? styles.errorSnackbar : styles.successSnackbar}
      >
        {snackbarMessage}
      </Snackbar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: theme.spacing.md,
  },
  card: {
    backgroundColor: theme.colors.surface,
    elevation: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
  },
  input: {
    marginBottom: theme.spacing.md,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
    marginTop: theme.spacing.sm,
    color: theme.colors.text,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  radioLabel: {
    fontSize: 16,
    marginLeft: theme.spacing.xs,
  },
  registerButton: {
    marginTop: theme.spacing.lg,
    paddingVertical: theme.spacing.xs,
  },
  registerButtonContent: {
    paddingVertical: theme.spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.lg,
  },
  footerText: {
    color: theme.colors.textSecondary,
  },
  linkText: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  backText: {
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
  },
  errorSnackbar: {
    backgroundColor: theme.colors.error,
  },
  successSnackbar: {
    backgroundColor: theme.colors.success,
  },
});
