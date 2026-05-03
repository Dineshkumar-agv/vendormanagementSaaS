import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { getApiError } from '../api/client';
import { addPayment, getOutstandingPayments, getPaymentHistory } from '../api/payments';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { SegmentedControl } from '../components/SegmentedControl';
import { TextField } from '../components/TextField';
import { colors } from '../theme/colors';
import { OutstandingPayment, Payment, PaymentMode } from '../types/api';
import { money, shortDate } from '../utils/format';

const paymentModes: { label: string; value: PaymentMode }[] = [
  { label: 'Cash', value: 'CASH' },
  { label: 'UPI', value: 'UPI' },
  { label: 'Bank', value: 'BANK_TRANSFER' },
];

export function PaymentScreen() {
  const [outstanding, setOutstanding] = useState<OutstandingPayment[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [history, setHistory] = useState<Payment[]>([]);
  const [amountPaid, setAmountPaid] = useState('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = outstanding.find((entry) => entry.orderId === selectedOrderId);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getOutstandingPayments();
      setOutstanding(result);
      const nextOrderId = selectedOrderId || result[0]?.orderId || '';
      setSelectedOrderId(nextOrderId);
      if (nextOrderId) {
        setHistory(await getPaymentHistory(nextOrderId));
      }
    } catch (caughtError) {
      setError(getApiError(caughtError));
    } finally {
      setLoading(false);
    }
  }, [selectedOrderId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function selectOrder(orderId: string) {
    setSelectedOrderId(orderId);
    setLoading(true);
    setError(null);
    try {
      setHistory(await getPaymentHistory(orderId));
    } catch (caughtError) {
      setError(getApiError(caughtError));
    } finally {
      setLoading(false);
    }
  }

  async function handlePayment() {
    if (!selectedOrderId) {
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await addPayment(selectedOrderId, Number(amountPaid), paymentMode);
      setAmountPaid('');
      await load();
    } catch (caughtError) {
      setError(getApiError(caughtError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Text style={styles.title}>Payments</Text>
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Card>
        <Text style={styles.sectionTitle}>Outstanding</Text>
        {outstanding.map((entry) => (
          <Pressable
            key={entry.orderId}
            onPress={() => selectOrder(entry.orderId)}
            style={[styles.outstandingRow, selectedOrderId === entry.orderId && styles.activeRow]}
          >
            <View style={styles.flex}>
              <Text style={styles.customer}>{entry.customer.name}</Text>
              <Text style={styles.meta}>Due {shortDate(entry.dueDate)}</Text>
            </View>
            <Text style={styles.amount}>{money(entry.outstanding)}</Text>
          </Pressable>
        ))}
        {!outstanding.length && !loading ? (
          <Text style={styles.meta}>No outstanding payments.</Text>
        ) : null}
      </Card>

      {selected ? (
        <Card>
          <Text style={styles.sectionTitle}>Add Payment</Text>
          <Text style={styles.meta}>Selected: {selected.customer.name}</Text>
          <TextField
            label="Amount paid"
            value={amountPaid}
            onChangeText={setAmountPaid}
            keyboardType="numeric"
          />
          <SegmentedControl options={paymentModes} value={paymentMode} onChange={setPaymentMode} />
          <Button
            title="Record Payment"
            onPress={handlePayment}
            loading={loading}
            disabled={!amountPaid || Number(amountPaid) <= 0}
          />
        </Card>
      ) : null}

      <Card>
        <Text style={styles.sectionTitle}>Payment History</Text>
        {history.map((payment) => (
          <View key={payment.id} style={styles.historyRow}>
            <Text style={styles.customer}>{money(payment.amountPaid)}</Text>
            <Text style={styles.meta}>
              {payment.paymentMode.replace(/_/g, ' ')} | {shortDate(payment.paymentDate)}
            </Text>
          </View>
        ))}
        {!history.length ? <Text style={styles.meta}>No payments recorded for this order.</Text> : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '900',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  outstandingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
    gap: 10,
  },
  activeRow: {
    borderColor: colors.primary,
    backgroundColor: '#edf7f2',
  },
  historyRow: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 8,
  },
  flex: {
    flex: 1,
  },
  customer: {
    color: colors.text,
    fontWeight: '900',
  },
  meta: {
    color: colors.muted,
    marginTop: 3,
  },
  amount: {
    color: colors.text,
    fontWeight: '900',
  },
  error: {
    color: colors.danger,
    fontWeight: '700',
  },
});
