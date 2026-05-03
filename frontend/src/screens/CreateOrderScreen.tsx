import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { createCustomer, getCustomers } from '../api/customers';
import { getApiError } from '../api/client';
import { createOrder } from '../api/orders';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { SegmentedControl } from '../components/SegmentedControl';
import { TextField } from '../components/TextField';
import { colors } from '../theme/colors';
import { Customer, FulfillmentType } from '../types/api';
import { money } from '../utils/format';

type DraftItem = {
  materialName: string;
  quantity: string;
  price: string;
};

export function CreateOrderScreen() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('DELIVERY');
  const [creditDays, setCreditDays] = useState('7');
  const [items, setItems] = useState<DraftItem[]>([
    { materialName: 'Cement Bags', quantity: '100', price: '250' },
  ]);
  const [driverName, setDriverName] = useState('');
  const [deliveryVehicleNumber, setDeliveryVehicleNumber] = useState('');
  const [pickupPersonName, setPickupPersonName] = useState('');
  const [pickupMobile, setPickupMobile] = useState('');
  const [pickupVehicleNumber, setPickupVehicleNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalAmount = useMemo(
    () =>
      items.reduce((sum, item) => {
        return sum + Number(item.quantity || 0) * Number(item.price || 0);
      }, 0),
    [items],
  );

  const loadCustomers = useCallback(async () => {
    try {
      const result = await getCustomers();
      setCustomers(result);
      if (!selectedCustomerId && result[0]) {
        setSelectedCustomerId(result[0].id);
      }
    } catch (caughtError) {
      setError(getApiError(caughtError));
    }
  }, [selectedCustomerId]);

  useFocusEffect(
    useCallback(() => {
      loadCustomers();
    }, [loadCustomers]),
  );

  function updateItem(index: number, patch: Partial<DraftItem>) {
    setItems((current) => current.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  async function handleAddCustomer() {
    setLoading(true);
    setError(null);
    try {
      const customer = await createCustomer({
        name: customerName,
        mobile: customerMobile,
        address: customerAddress,
      });
      setCustomers((current) => [...current, customer]);
      setSelectedCustomerId(customer.id);
      setCustomerName('');
      setCustomerMobile('');
      setCustomerAddress('');
    } catch (caughtError) {
      setError(getApiError(caughtError));
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateOrder() {
    setLoading(true);
    setError(null);
    try {
      const order = await createOrder({
        customerId: selectedCustomerId,
        fulfillmentType,
        totalAmount,
        creditDays: Number(creditDays),
        items: items.map((item) => ({
          materialName: item.materialName,
          quantity: Number(item.quantity),
          price: Number(item.price),
        })),
        driverName: fulfillmentType === 'DELIVERY' ? driverName : undefined,
        deliveryVehicleNumber: fulfillmentType === 'DELIVERY' ? deliveryVehicleNumber : undefined,
        pickupPersonName: fulfillmentType === 'PICKUP' ? pickupPersonName : undefined,
        pickupMobile: fulfillmentType === 'PICKUP' ? pickupMobile : undefined,
        pickupVehicleNumber: fulfillmentType === 'PICKUP' ? pickupVehicleNumber : undefined,
      });
      Alert.alert('Order created', `Order ${order.id.slice(0, 8)} created successfully`);
    } catch (caughtError) {
      setError(getApiError(caughtError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Text style={styles.title}>Create Order</Text>

      <Card>
        <Text style={styles.sectionTitle}>Customer</Text>
        <View style={styles.customerList}>
          {customers.map((customer) => (
            <Pressable
              key={customer.id}
              onPress={() => setSelectedCustomerId(customer.id)}
              style={[
                styles.customerChip,
                selectedCustomerId === customer.id && styles.customerChipActive,
              ]}
            >
              <Text
                style={[
                  styles.customerChipText,
                  selectedCustomerId === customer.id && styles.customerChipTextActive,
                ]}
              >
                {customer.name}
              </Text>
            </Pressable>
          ))}
        </View>
        <TextField label="New customer name" value={customerName} onChangeText={setCustomerName} />
        <TextField
          label="New customer mobile"
          value={customerMobile}
          onChangeText={setCustomerMobile}
          keyboardType="phone-pad"
          maxLength={10}
        />
        <TextField
          label="New customer address"
          value={customerAddress}
          onChangeText={setCustomerAddress}
          multiline
        />
        <Button title="Add Customer" onPress={handleAddCustomer} variant="secondary" loading={loading} />
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Materials</Text>
        {items.map((item, index) => (
          <View key={index} style={styles.itemBox}>
            <TextField
              label="Material"
              value={item.materialName}
              onChangeText={(value) => updateItem(index, { materialName: value })}
            />
            <View style={styles.twoCols}>
              <TextField
                label="Qty"
                value={item.quantity}
                keyboardType="numeric"
                onChangeText={(value) => updateItem(index, { quantity: value })}
                containerStyle={styles.flexInput}
              />
              <TextField
                label="Price"
                value={item.price}
                keyboardType="numeric"
                onChangeText={(value) => updateItem(index, { price: value })}
                containerStyle={styles.flexInput}
              />
            </View>
          </View>
        ))}
        <Button
          title="Add Material"
          variant="secondary"
          onPress={() => setItems((current) => [...current, { materialName: '', quantity: '', price: '' }])}
        />
        <Text style={styles.total}>Total {money(totalAmount)}</Text>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Fulfillment</Text>
        <SegmentedControl
          value={fulfillmentType}
          onChange={setFulfillmentType}
          options={[
            { label: 'Delivery', value: 'DELIVERY' },
            { label: 'Pickup', value: 'PICKUP' },
          ]}
        />
        <TextField
          label="Credit days"
          value={creditDays}
          onChangeText={setCreditDays}
          keyboardType="number-pad"
        />
        {fulfillmentType === 'DELIVERY' ? (
          <>
            <TextField label="Driver name" value={driverName} onChangeText={setDriverName} />
            <TextField
              label="Delivery vehicle number"
              value={deliveryVehicleNumber}
              onChangeText={setDeliveryVehicleNumber}
              autoCapitalize="characters"
            />
          </>
        ) : (
          <>
            <TextField
              label="Pickup person"
              value={pickupPersonName}
              onChangeText={setPickupPersonName}
            />
            <TextField
              label="Pickup mobile"
              value={pickupMobile}
              onChangeText={setPickupMobile}
              keyboardType="phone-pad"
              maxLength={10}
            />
            <TextField
              label="Pickup vehicle number"
              value={pickupVehicleNumber}
              onChangeText={setPickupVehicleNumber}
              autoCapitalize="characters"
            />
          </>
        )}
      </Card>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button
        title="Create Order"
        onPress={handleCreateOrder}
        loading={loading}
        disabled={!selectedCustomerId || totalAmount <= 0}
      />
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
  customerList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  customerChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  customerChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  customerChipText: {
    color: colors.text,
    fontWeight: '700',
  },
  customerChipTextActive: {
    color: '#ffffff',
  },
  itemBox: {
    gap: 10,
  },
  twoCols: {
    flexDirection: 'row',
    gap: 10,
  },
  flexInput: {
    flex: 1,
  },
  total: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  error: {
    color: colors.danger,
    fontWeight: '700',
  },
});
