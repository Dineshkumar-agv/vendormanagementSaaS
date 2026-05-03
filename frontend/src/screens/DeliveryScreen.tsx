import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { getApiError } from '../api/client';
import { assignDriver, markDelivered, markDispatched } from '../api/fulfillment';
import { getOrders } from '../api/orders';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { StatusPill } from '../components/StatusPill';
import { TextField } from '../components/TextField';
import { OrdersStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { Order } from '../types/api';

type Props = NativeStackScreenProps<OrdersStackParamList, 'Delivery'>;

export function DeliveryScreen({ route }: Props) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState(route.params?.orderId || '');
  const [driverName, setDriverName] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deliveryOrders = useMemo(
    () => orders.filter((order) => order.fulfillmentType === 'DELIVERY'),
    [orders],
  );

  const selectedOrder = deliveryOrders.find((order) => order.id === selectedOrderId);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getOrders();
      setOrders(result);
      const current = result.find((order) => order.id === selectedOrderId);
      if (current?.delivery) {
        setDriverName(current.delivery.driverName);
        setVehicleNumber(current.delivery.vehicleNumber);
      }
      if (!selectedOrderId) {
        const firstDelivery = result.find((order) => order.fulfillmentType === 'DELIVERY');
        if (firstDelivery) {
          setSelectedOrderId(firstDelivery.id);
        }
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

  async function runAction(action: () => Promise<Order>) {
    if (!selectedOrderId) {
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const updated = await action();
      setOrders((current) => current.map((order) => (order.id === updated.id ? updated : order)));
    } catch (caughtError) {
      setError(getApiError(caughtError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Text style={styles.title}>Delivery</Text>
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Card>
        <Text style={styles.sectionTitle}>Delivery Orders</Text>
        <View style={styles.orderList}>
          {deliveryOrders.map((order) => (
            <Pressable
              key={order.id}
              onPress={() => {
                setSelectedOrderId(order.id);
                setDriverName(order.delivery?.driverName || '');
                setVehicleNumber(order.delivery?.vehicleNumber || '');
              }}
              style={[styles.orderChip, selectedOrderId === order.id && styles.orderChipActive]}
            >
              <Text
                style={[
                  styles.orderChipText,
                  selectedOrderId === order.id && styles.orderChipTextActive,
                ]}
              >
                {order.customer?.name || order.id.slice(0, 8)}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>

      {selectedOrder ? (
        <>
          <Card>
            <Text style={styles.sectionTitle}>{selectedOrder.customer?.name || 'Selected order'}</Text>
            <StatusPill label={selectedOrder.status} />
            <TextField label="Driver name" value={driverName} onChangeText={setDriverName} />
            <TextField
              label="Vehicle number"
              value={vehicleNumber}
              onChangeText={setVehicleNumber}
              autoCapitalize="characters"
            />
          </Card>

          <Button
            title="Assign Driver"
            loading={loading}
            onPress={() => runAction(() => assignDriver(selectedOrder.id, driverName, vehicleNumber))}
          />
          <Button
            title="Mark Dispatched"
            variant="secondary"
            loading={loading}
            onPress={() => runAction(() => markDispatched(selectedOrder.id))}
          />
          <Button
            title="Mark Delivered"
            variant="secondary"
            loading={loading}
            onPress={() => runAction(() => markDelivered(selectedOrder.id))}
          />
        </>
      ) : (
        <Text style={styles.empty}>No delivery orders available.</Text>
      )}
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
  orderList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  orderChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  orderChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  orderChipText: {
    color: colors.text,
    fontWeight: '700',
  },
  orderChipTextActive: {
    color: '#ffffff',
  },
  empty: {
    color: colors.muted,
    textAlign: 'center',
  },
  error: {
    color: colors.danger,
    fontWeight: '700',
  },
});
