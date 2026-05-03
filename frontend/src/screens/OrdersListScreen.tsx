import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { getOrders } from '../api/orders';
import { getApiError } from '../api/client';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { StatusPill } from '../components/StatusPill';
import { OrdersStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { Order } from '../types/api';
import { money, shortDate } from '../utils/format';

type Props = NativeStackScreenProps<OrdersStackParamList, 'OrdersList'>;

export function OrdersListScreen({ navigation }: Props) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setOrders(await getOrders());
    } catch (caughtError) {
      setError(getApiError(caughtError));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <Screen scroll={false}>
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}>
            <Card>
              <View style={styles.row}>
                <View style={styles.flex}>
                  <Text style={styles.customer}>{item.customer?.name || 'Customer'}</Text>
                  <Text style={styles.meta}>
                    {item.fulfillmentType} | Due {shortDate(item.dueDate)}
                  </Text>
                </View>
                <Text style={styles.amount}>{money(item.totalAmount)}</Text>
              </View>
              <StatusPill label={item.status} />
            </Card>
          </Pressable>
        )}
        ListEmptyComponent={
          !loading ? <Text style={styles.empty}>No orders yet. Create your first order.</Text> : null
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
    paddingBottom: 24,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  flex: {
    flex: 1,
  },
  customer: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  meta: {
    color: colors.muted,
    marginTop: 4,
  },
  amount: {
    color: colors.text,
    fontWeight: '900',
  },
  empty: {
    color: colors.muted,
    textAlign: 'center',
    marginTop: 30,
  },
  error: {
    color: colors.danger,
    fontWeight: '700',
  },
});
