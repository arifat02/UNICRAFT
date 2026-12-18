
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import {
  Package,
  RefreshCw,
  ShoppingBag,
  CheckCircle,
} from 'lucide-react';

type Order = {
  id: string;
  order_number: string;
  customer_id: string | null;
  status: string;
  payment_method: string;
  payment_status: string;
  subtotal: number;
  shipping_fee: number;
  discount_amount: number;
  total: number;
  recipient_name: string;
  phone: string;
  delivery_address: string;
  area: string | null;
  city: string;
  postal_code: string | null;
  customer_note: string | null;
  created_at: string;
};

type OrderItem = {
  id: string;
  order_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};

const money = (amount: number) =>
  `৳${Number(amount).toLocaleString('en-BD')}`;

export default function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [items, setItems] = useState<Record<string, OrderItem[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmingOrderId, setConfirmingOrderId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState('');

  async function fetchOrders() {
    setLoading(true);
    setError('');

    try {
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (orderError) throw orderError;

      const loadedOrders = (orderData || []) as Order[];
      setOrders(loadedOrders);

      if (loadedOrders.length === 0) {
        setItems({});
        return;
      }

      const orderIds = loadedOrders.map((order) => order.id);

      const { data: itemData, error: itemError } = await supabase
        .from('order_items')
        .select('*')
        .in('order_id', orderIds);

      if (itemError) throw itemError;

      const groupedItems: Record<string, OrderItem[]> = {};

      (itemData || []).forEach((item) => {
        const orderItem = item as OrderItem;

        if (!groupedItems[orderItem.order_id]) {
          groupedItems[orderItem.order_id] = [];
        }

        groupedItems[orderItem.order_id].push(orderItem);
      });

      setItems(groupedItems);
    } catch (err: unknown) {
      console.error('Could not load orders:', err);
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load orders.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchOrders();
  }, []);

  async function handleConfirmOrder(order: Order) {
    const confirmed = window.confirm(
      `Have you contacted ${order.recipient_name} at ${order.phone}, and has the customer agreed to this order?\n\nConfirming will deduct the ordered quantities from product stock.`
    );

    if (!confirmed) return;

    setConfirmingOrderId(order.id);
    setError('');
    setSuccessMessage('');

    try {
      const { error: confirmError } = await supabase.rpc(
        'confirm_order_and_deduct_stock',
        {
          p_order_id: order.id,
        }
      );

      if (confirmError) throw confirmError;

      setSuccessMessage(
        `Order ${order.order_number} confirmed. Product stock has been updated.`
      );

      await fetchOrders();
    } catch (err: unknown) {
      console.error('Order confirmation failed:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Could not confirm this order.'
      );
    } finally {
      setConfirmingOrderId(null);
    }
  }

  return (
    <section className="dashboard-panel" style={{ marginBottom: 24 }}>
      <div className="panel-heading">
        <div>
          <h2>Customer orders</h2>
          <p>View and confirm orders placed through the UniCraft store.</p>
        </div>

        <button
          type="button"
          className="button button-plain"
          onClick={() => void fetchOrders()}
          disabled={loading || confirmingOrderId !== null}
        >
          <RefreshCw size={15} />
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <p role="alert" style={{ color: '#b42318' }}>
          {error}
        </p>
      )}

      {successMessage && (
        <p role="status" style={{ color: '#267a45' }}>
          <CheckCircle size={16} style={{ verticalAlign: 'middle' }} />{' '}
          {successMessage}
        </p>
      )}

      {loading && <p>Loading customer orders...</p>}

      {!loading && !error && orders.length === 0 && (
        <div style={{ textAlign: 'center', padding: 30 }}>
          <ShoppingBag size={28} />
          <h3>No orders yet</h3>
          <p>New customer orders will appear here.</p>
        </div>
      )}

      {!loading && orders.map((order) => (
        <details
          key={order.id}
          style={{
            borderTop: '1px solid #e8e2d9',
            padding: '18px 0',
          }}
        >
          <summary
            style={{
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <b>{order.order_number}</b>
              <small
                style={{
                  display: 'block',
                  marginTop: 5,
                  color: '#777',
                }}
              >
                {order.recipient_name} · {order.phone}
              </small>
              <small style={{ color: '#777' }}>
                {new Date(order.created_at).toLocaleString()}
              </small>
            </div>

            <div style={{ textAlign: 'right' }}>
              <b>{money(order.total)}</b>
              <small
                style={{
                  display: 'block',
                  marginTop: 5,
                  textTransform: 'capitalize',
                }}
              >
                {order.status}
              </small>
            </div>
          </summary>

          <div style={{ marginTop: 20 }}>
            <p>
              <b>Customer type:</b>{' '}
              {order.customer_id
                ? 'Registered customer'
                : 'Guest checkout'}
            </p>

            <p>
              <b>Recipient:</b> {order.recipient_name}
            </p>

            <p>
              <b>Phone:</b> {order.phone}
            </p>

            <p>
              <b>Delivery address:</b>{' '}
              {order.delivery_address}
              {order.area ? `, ${order.area}` : ''}
              {order.city ? `, ${order.city}` : ''}
              {order.postal_code ? `, ${order.postal_code}` : ''}
            </p>

            <p>
              <b>Payment:</b>{' '}
              {order.payment_method} · {order.payment_status}
            </p>

            {order.customer_note && (
              <p>
                <b>Customer note:</b> {order.customer_note}
              </p>
            )}

            <h3 style={{ marginTop: 20 }}>
              <Package size={17} /> Purchased products
            </h3>

            {(items[order.id] || []).length === 0 ? (
              <p>No order items found.</p>
            ) : (
              (items[order.id] || []).map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '10px 0',
                    borderBottom: '1px solid #eee',
                  }}
                >
                  <span>
                    {item.product_name} × {item.quantity}
                  </span>
                  <b>{money(item.line_total)}</b>
                </div>
              ))
            )}

            <div style={{ marginTop: 16, textAlign: 'right' }}>
              <p>Subtotal: {money(order.subtotal)}</p>
              <p>Delivery: {money(order.shipping_fee)}</p>
              <p>Discount: {money(order.discount_amount)}</p>
              <h3>Total: {money(order.total)}</h3>
            </div>

{String(order.status).trim().toLowerCase() === 'placed' && (              <div style={{ marginTop: 20 }}>
                <button
                  type="button"
                  className="button button-dark"
                  onClick={() => void handleConfirmOrder(order)}
                  disabled={confirmingOrderId !== null}
                >
                  <CheckCircle size={16} />
                  {confirmingOrderId === order.id
                    ? 'Confirming...'
                    : 'Confirm Order'}
                </button>

                <p style={{ color: '#777', fontSize: 13 }}>
                  Confirm only after contacting the customer and receiving
                  their agreement. Stock will be deducted upon confirmation.
                </p>
              </div>
            )}
          </div>
        </details>
      ))}
    </section>
  );
}
