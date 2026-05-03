import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { requestOtp } from '../api/auth';
import { getApiError } from '../api/client';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { TextField } from '../components/TextField';
import { useAuth } from '../context/AuthContext';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { colors } from '../theme/colors';

export function LoginScreen() {
  const { login } = useAuth();
  const { loading, error, run } = useAsyncAction();
  const [name, setName] = useState('Demo Vendor');
  const [mobile, setMobile] = useState('9876543210');
  const [otp, setOtp] = useState('123456');

  async function handleRequestOtp() {
    try {
      const result = await run(() => requestOtp(name, mobile));
      Alert.alert('OTP generated', `Use OTP ${result.otp}`);
    } catch {
      // Error is rendered below the form.
    }
  }

  async function handleLogin() {
    try {
      await run(() => login({ name, mobile, otp }));
    } catch (caughtError) {
      Alert.alert('Login failed', getApiError(caughtError));
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Vendor Management</Text>
        <Text style={styles.subtitle}>Orders, fulfillment, credit, and payment tracking.</Text>
      </View>

      <Card>
        <TextField label="Vendor name" value={name} onChangeText={setName} />
        <TextField
          label="Mobile"
          value={mobile}
          onChangeText={setMobile}
          keyboardType="phone-pad"
          maxLength={10}
        />
        <TextField
          label="OTP"
          value={otp}
          onChangeText={setOtp}
          keyboardType="number-pad"
          maxLength={8}
          secureTextEntry
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title="Request OTP" onPress={handleRequestOtp} variant="secondary" loading={loading} />
        <Button title="Login" onPress={handleLogin} loading={loading} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: 28,
    marginBottom: 8,
    gap: 8,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  error: {
    color: colors.danger,
    fontWeight: '700',
  },
});
