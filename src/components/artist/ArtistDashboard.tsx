import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import {
  BadgeCheck,
  CalendarDays,
  CircleHelp,
  Package,
  Sparkles,
  Wallet,
  ShoppingBag,
  Clock3,
  Banknote,
} from 'lucide-react';

export type ArtistTab = 'dashboard' | 'products' | 'sales' | 'earnings';

type ArtistDashboardProps = {
  userId: string;
  activeTab: ArtistTab;
};

type ArtistProfile = {
  display_name: string;
  specialty: string | null;
  location: string | null;
  bio: string | null;
};

type ArtistProduct = {
  id: string;
  name: string;
  price: number;
  artist_cost: number | null;
  stock_quantity: number;
  status: string;
};

type ArtistSale = {
  id: string;
  order_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  artist_unit_cost: number | null;
  line_total: number;
  created_at: string;
};

type ArtistEarning = {
  id: string;
  order_item_id: string | null;
  gross_amount: number;
  platform_fee: number;
  net_amount: number;
  status: string;
  earned_at: string;
};

type ArtistCashPayment = {
  id: string;
  amount: number;
  paid_at: string;
  admin_note: string | null;
};

const money = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString('en-BD')}`;

export default function ArtistDashboard({
  userId,
  activeTab,
}: ArtistDashboardProps) {
  const [profile, setProfile] = useState<ArtistProfile | null>(null);
  const [products, setProducts] = useState<ArtistProduct[]>([]);
  const [sales, setSales] = useState<ArtistSale[]>([]);
  const [earnings, setEarnings] = useState<ArtistEarning[]>([]);
  const [payments, setPayments] = useState<ArtistCashPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!userId) {
      setError('Please sign in to view your artist dashboard.');
      setLoading(false);
      return;
    }

    void fetchDashboard();
  }, [userId]);

  async function fetchDashboard() {
    setLoading(true);
    setError('');

    try {
      const [
        profileResult,
        productsResult,
        earningsResult,
        paymentsResult,
      ] = await Promise.all([
        supabase
          .from('artist_profiles')
          .select('display_name, specialty, location, bio')
          .eq('user_id', userId)
          .maybeSingle(),

        supabase
          .from('products')
          .select('id, name, price, artist_cost, stock_quantity, status')
          .eq('artist_id', userId)
          .order('created_at', { ascending: false }),

        supabase
          .from('artist_earnings')
          .select(
            'id, order_item_id, gross_amount, platform_fee, net_amount, status, earned_at'
          )
          .eq('artist_id', userId)
          .order('earned_at', { ascending: false }),

        supabase
          .from('artist_cash_payments')
          .select('id, amount, paid_at, admin_note')
          .eq('artist_id', userId)
          .order('paid_at', { ascending: false }),
      ]);

      const queryError =
        profileResult.error ||
        productsResult.error ||
        earningsResult.error ||
        paymentsResult.error;

      if (queryError) throw queryError;

      const loadedEarnings = (earningsResult.data || []) as ArtistEarning[];

      setProfile(profileResult.data);
      setProducts((productsResult.data || []) as ArtistProduct[]);
      setEarnings(loadedEarnings);
      setPayments((paymentsResult.data || []) as ArtistCashPayment[]);

      // Only show sales linked to confirmed artist earnings.
      const confirmedOrderItemIds = loadedEarnings
        .map((earning) => earning.order_item_id)
        .filter((id): id is string => Boolean(id));

      if (confirmedOrderItemIds.length === 0) {
        setSales([]);
      } else {
        const { data: salesData, error: salesError } = await supabase
          .from('order_items')
          .select(
            'id, order_id, product_name, quantity, unit_price, artist_unit_cost, line_total, created_at'
          )
          .eq('artist_id', userId)
          .in('id', confirmedOrderItemIds)
          .order('created_at', { ascending: false });

        if (salesError) throw salesError;

        setSales((salesData || []) as ArtistSale[]);
      }
    } catch (err: unknown) {
      console.error('Could not load artist dashboard:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Could not load your artist dashboard.'
      );
    } finally {
      setLoading(false);
    }
  }

  const activeProducts = products.filter(
    (product) => product.status === 'active'
  );

  const totalUnitsSold = sales.reduce(
    (total, sale) => total + Number(sale.quantity || 0),
    0
  );

  const totalSales = sales.reduce(
    (total, sale) => total + Number(sale.line_total || 0),
    0
  );

  const totalEarnings = earnings
    .filter((earning) => earning.status !== 'void')
    .reduce(
      (total, earning) => total + Number(earning.net_amount || 0),
      0
    );

  const pendingEarnings = earnings
    .filter((earning) => earning.status === 'pending')
    .reduce(
      (total, earning) => total + Number(earning.net_amount || 0),
      0
    );

  const availableEarnings = earnings
    .filter((earning) => earning.status === 'available')
    .reduce(
      (total, earning) => total + Number(earning.net_amount || 0),
      0
    );

  const totalPaid = payments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const outstandingBalance = Math.max(0, totalEarnings - totalPaid);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-BD', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="container page-container">
          <p>Loading your artist dashboard...</p>
        </div>
      </div>
    );
  }

  const pageTitles: Record<ArtistTab, string> = {
    dashboard: 'Your dashboard',
    products: 'Your products',
    sales: 'Your sales',
    earnings: 'Your earnings',
  };

  return (
    <div className="dashboard-page">
      <div className="container page-container">
        <div className="dashboard-topline">
          <div>
            <div className="eyebrow">CREATOR SPACE / ARTIST DASHBOARD</div>
            <h1>
              {activeTab === 'dashboard' ? (
                <>
                  Welcome, <em>{profile?.display_name || 'maker'}.</em>
                </>
              ) : (
                <em>{pageTitles[activeTab]}.</em>
              )}
            </h1>
            <p>Your UniCraft collaboration overview.</p>
          </div>

          <span className="admin-mode-pill">
            <BadgeCheck size={15} /> Verified artist
          </span>
        </div>

        {error && (
          <div className="demo-notice" style={{ color: '#b42318' }}>
            {error}
          </div>
        )}

        {!error && !profile && (
          <div className="demo-notice">
            Your artist profile has not been created yet. Please contact
            UniCraft's administration team.
          </div>
        )}

        {activeTab === 'dashboard' && (
          <>
            <div className="demo-notice">
              <CircleHelp size={16} />
              <span>
                <b>Your artist workspace</b> — View your products, sales,
                agreed artist amounts, earnings and cash payments.
                UniCraft manages listings, inventory, pricing and customer
                orders.
              </span>
            </div>

            <div className="dashboard-stats">
              <div>
                <span className="stat-icon"><Package size={19} /></span>
                <small>Active products</small>
                <b>{activeProducts.length}</b>
                <em>Managed by UniCraft</em>
              </div>

              <div>
                <span className="stat-icon"><ShoppingBag size={19} /></span>
                <small>Units sold</small>
                <b>{totalUnitsSold}</b>
                <em>{sales.length} sales records</em>
              </div>

              <div>
                <span className="stat-icon"><Wallet size={19} /></span>
                <small>Total artist earnings</small>
                <b>{money(totalEarnings)}</b>
                <em>Based on agreed amounts</em>
              </div>

              <div>
                <span className="stat-icon"><Clock3 size={19} /></span>
                <small>Outstanding balance</small>
                <b>{money(outstandingBalance)}</b>
                <em>After recorded cash payments</em>
              </div>
            </div>

            <div className="dashboard-grid">
              <section className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Recent sales</h2>
                    <p>Your latest confirmed sales.</p>
                  </div>
                </div>

                {sales.length === 0 ? (
                  <p className="panel-hint">
                    Your confirmed sales will appear here when orders are
                    confirmed by UniCraft.
                  </p>
                ) : (
                  sales.slice(0, 5).map((sale) => {
                    const artistAmount =
                      sale.artist_unit_cost === null
                        ? null
                        : Number(sale.artist_unit_cost) *
                          Number(sale.quantity);

                    return (
                      <div className="order-row" key={sale.id}>
                        <div>
                          <b>{sale.product_name}</b>
                          <small>
                            {sale.quantity} sold · {formatDate(sale.created_at)}
                          </small>
                          <small>
                            Your earnings:{' '}
                            {artistAmount === null
                              ? 'Not available'
                              : money(artistAmount)}
                          </small>
                        </div>
                        <b>{money(sale.line_total)}</b>
                      </div>
                    );
                  })
                )}
              </section>

              <section className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Your artist profile</h2>
                    <p>{profile?.specialty || 'Specialty not added yet'}</p>
                  </div>
                  <CalendarDays size={22} />
                </div>

                <p className="panel-hint">
                  {profile?.bio || 'Your artist introduction has not been added yet.'}
                </p>
                <p className="panel-hint">
                  Location: {profile?.location || 'Not added yet'}
                </p>
              </section>
            </div>

            <div className="dashboard-bottom">
              <div className="dashboard-panel tip-panel">
                <span className="tip-icon"><Sparkles size={20} /></span>
                <div>
                  <b>A little note from UniCraft</b>
                  <p>
                    Keep creating beautiful handmade pieces. Our team manages
                    your product listings and customer orders while you focus
                    on your craft.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'products' && (
          <section className="dashboard-panel inventory-panel">
            <div className="panel-heading">
              <div>
                <h2>My Products</h2>
                <p>
                  All products assigned to your artist profile.
                </p>
              </div>
              <Package size={22} />
            </div>

            {products.length === 0 ? (
              <p className="panel-hint">
                No products have been assigned to your artist profile yet.
                UniCraft will add your approved products here.
              </p>
            ) : (
              <div className="inventory-list">
                {products.map((product) => (
                  <div className="inventory-row" key={product.id}>
                    <div className="inventory-name">
                      <b>{product.name}</b>
                      <small>
                        {product.status === 'active'
                          ? 'Active listing'
                          : product.status}
                      </small>
                      <small>
                        Your agreed amount:{' '}
                        {product.artist_cost === null
                          ? 'Not configured'
                          : money(product.artist_cost)}
                      </small>
                      <small>
                        Customer selling price: {money(product.price)}
                      </small>
                      <small>
                        Current stock: {product.stock_quantity}
                      </small>
                    </div>

                    <span className="status-live">{product.status}</span>
                  </div>
                ))}
              </div>
            )}

            <p className="panel-hint">
              UniCraft manages product prices, listings and stock. Your
              agreed amount is what you receive for each sold unit.
            </p>
          </section>
        )}

        {activeTab === 'sales' && (
          <section className="dashboard-panel orders-panel">
            <div className="panel-heading">
              <div>
                <h2>Sales History</h2>
                <p>
                  Confirmed sales of products assigned to you.
                </p>
              </div>
              <ShoppingBag size={22} />
            </div>

            <div className="dashboard-stats">
              <div>
                <span className="stat-icon"><ShoppingBag size={19} /></span>
                <small>Units sold</small>
                <b>{totalUnitsSold}</b>
              </div>
              <div>
                <span className="stat-icon"><Wallet size={19} /></span>
                <small>Customer sales total</small>
                <b>{money(totalSales)}</b>
              </div>
            </div>

            {sales.length === 0 ? (
              <p className="panel-hint">
                Your confirmed sales will appear here when UniCraft confirms
                orders containing your products.
              </p>
            ) : (
              sales.map((sale) => {
                const artistAmount =
                  sale.artist_unit_cost === null
                    ? null
                    : Number(sale.artist_unit_cost) *
                      Number(sale.quantity);

                return (
                  <div className="order-row" key={sale.id}>
                    <div>
                      <b>{sale.product_name}</b>
                      <small>
                        {sale.quantity} sold · {formatDate(sale.created_at)}
                      </small>
                      <small>
                        Customer price per unit: {money(sale.unit_price)}
                      </small>
                      <small>
                        Your agreed amount per unit:{' '}
                        {sale.artist_unit_cost === null
                          ? 'Not available'
                          : money(sale.artist_unit_cost)}
                      </small>
                      <small>
                        Your earnings from this sale:{' '}
                        {artistAmount === null
                          ? 'Not available'
                          : money(artistAmount)}
                      </small>
                    </div>

                    <b>{money(sale.line_total)}</b>
                  </div>
                );
              })
            )}

            <p className="panel-hint">
              The amount on the right is the total paid by the customer
              for that product line, not your artist earnings.
            </p>
          </section>
        )}

        {activeTab === 'earnings' && (
          <>
            <div className="dashboard-stats">
              <div>
                <span className="stat-icon"><Wallet size={19} /></span>
                <small>Total earned</small>
                <b>{money(totalEarnings)}</b>
              </div>
              <div>
                <span className="stat-icon"><Clock3 size={19} /></span>
                <small>Pending earnings</small>
                <b>{money(pendingEarnings)}</b>
              </div>
              <div>
                <span className="stat-icon"><BadgeCheck size={19} /></span>
                <small>Available earnings</small>
                <b>{money(availableEarnings)}</b>
              </div>
              <div>
                <span className="stat-icon"><Banknote size={19} /></span>
                <small>Outstanding balance</small>
                <b>{money(outstandingBalance)}</b>
              </div>
            </div>

            <div className="dashboard-grid">
              <section className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Earnings History</h2>
                    <p>Your earnings based on agreed artist amounts.</p>
                  </div>
                </div>

                {earnings.length === 0 ? (
                  <p className="panel-hint">
                    Your earnings will appear here after UniCraft confirms
                    orders containing your products.
                  </p>
                ) : (
                  earnings.map((earning) => (
                    <div className="order-row" key={earning.id}>
                      <div>
                        <b>{money(earning.net_amount)}</b>
                        <small>{formatDate(earning.earned_at)}</small>
                      </div>
                      <span className="order-status">{earning.status}</span>
                    </div>
                  ))
                )}

                <p className="panel-hint">
                  Pending earnings become available after delivery and
                  customer payment are verified by UniCraft.
                </p>
              </section>

              <section className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Cash Payment History</h2>
                    <p>Cash payments recorded by UniCraft.</p>
                  </div>
                  <Banknote size={22} />
                </div>

                <div style={{ marginBottom: 16 }}>
                  <div className="order-row">
                    <b>Total artist earnings</b>
                    <b>{money(totalEarnings)}</b>
                  </div>
                  <div className="order-row">
                    <b>Total cash received</b>
                    <b>{money(totalPaid)}</b>
                  </div>
                  <div className="order-row">
                    <b>Remaining balance</b>
                    <b>{money(outstandingBalance)}</b>
                  </div>
                </div>

                {payments.length === 0 ? (
                  <p className="panel-hint">
                    No cash payments have been recorded yet.
                  </p>
                ) : (
                  payments.map((payment) => (
                    <div className="order-row" key={payment.id}>
                      <div>
                        <b>{money(payment.amount)}</b>
                        <small>Cash · {formatDate(payment.paid_at)}</small>
                        {payment.admin_note && (
                          <small>{payment.admin_note}</small>
                        )}
                      </div>
                      <span className="order-status">Paid</span>
                    </div>
                  ))
                )}

                <p className="panel-hint">
                  UniCraft records all cash payments. You can view your
                  payment history here.
                </p>
              </section>
            </div>
          </>
        )}
      </div>
    </div>
  );
}