import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { getApiError } from '../api/client';
import { getOrderById } from '../api/orders';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { StatusPill } from '../components/StatusPill';
import { OrdersStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { Order } from '../types/api';
import { money, shortDate } from '../utils/format';

type Props = NativeStackScreenProps<OrdersStackParamList, 'OrderDetail'>;

export function OrderDetailScreen({ route, navigation }: Props) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setOrder(await getOrderById(route.params.orderId));
    } catch (caughtError) {
      setError(getApiError(caughtError));
    } finally {
      setLoading(false);
    }
  }, [route.params.orderId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }

  if (!order) {
    return (
      <Screen>
        <Text style={styles.error}>{error || 'Order not found'}</Text>
      </Screen>
    );
  }

  const paid = order.payments.reduce((sum, payment) => sum + Number(payment.amountPaid), 0);
  const outstanding = Number(order.totalAmount) - paid;

  return (
    <Screen>
      <Card>
        <Text style={styles.customer}>{order.customer?.name || 'Customer'}</Text>
        <StatusPill label={order.status} />
        <Text style={styles.meta}>{order.fulfillmentType}</Text>
        <Text style={styles.meta}>Due {shortDate(order.dueDate)}</Text>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Items</Text>
        {order.items.map((item) => (
          <View key={item.id} style={styles.line}>
            <Text style={styles.lineName}>{item.materialName}</Text>
            <Text style={styles.lineMeta}>
              {Number(item.quantity)} x {money(item.price)}
            </Text>
          </View>
        ))}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Payment</Text>
        <Text style={styles.amount}>Total {money(order.totalAmount)}</Text>
        <Text style={styles.meta}>Paid {money(paid)}</Text>
        <Text style={styles.meta}>Outstanding {money(outstanding)}</Text>
      </Card>

      {order.fulfillmentType === 'DELIVERY' ? (
        <Button
          title="Manage Delivery"
          onPress={() => navigation.navigate('Delivery', { orderId: order.id })}
        />
      ) : (
        <Button title="Manage Pickup" onPress={() => navigation.navigate('Pickup', { orderId: order.id })} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  customer: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  meta: {
    color: colors.muted,
    fontWeight: '700',
  },
  line: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 8,
  },
  lineName: {
    color: colors.text,
    fontWeight: '800',
  },
  lineMeta: {
    color: colors.muted,
    marginTop: 3,
  },
  amount: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
  },
  error: {
    color: colors.danger,
    fontWeight: '700',
  },
});
