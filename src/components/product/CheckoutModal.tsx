
import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  Wallet,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

const money = (amount: number) =>
  `৳${amount.toLocaleString('en-BD')}`;

export type CheckoutDetails = {
  recipientName: string;
  phone: string;
  deliveryAddress: string;
  area: string;
  city: string;
  customerNote: string;
};

type CheckoutModalProps = {
  subtotal: number;
  onClose: () => void;
  onPlace: (details: CheckoutDetails) => Promise<string>;
};

export default function CheckoutModal({
  subtotal,
  onClose,
  onPlace,
}: CheckoutModalProps) {
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('Dhaka');
  const [customerNote, setCustomerNote] = useState('');

  const [profileLoading, setProfileLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderNumber, setOrderNumber] = useState('');

  // Automatically fill delivery details for registered customers.
  // Guest customers can enter their details manually.
  useEffect(() => {
    let cancelled = false;

    async function loadCustomerProfile() {
      setProfileLoading(true);

      try {
        const { data: authData, error: authError } =
          await supabase.auth.getUser();
                  if (authError) throw authError;

console.log('Logged-in user:', authData.user?.id);
console.log('Logged-in email:', authData.user?.email);

        if (!authData.user) return;

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select(
            'full_name, phone, district, area, full_address, city'
          )
          .eq('id', authData.user.id)
          .maybeSingle();

        if (profileError) throw profileError;
console.log('Loaded customer profile:', profile);
        if (!profile || cancelled) return;

        setRecipientName(profile.full_name || '');
        setPhone(profile.phone || '');
        setDeliveryAddress(profile.full_address || '');

        setArea(
          [profile.area, profile.district]
            .filter(Boolean)
            .join(', ')
        );

        setCity(profile.city || 'Dhaka');
      } catch (err) {
        console.error('Could not load customer profile:', err);

        if (!cancelled) {
          setError(
            'Could not load your saved details. You can enter them manually.'
          );
        }
      } finally {
        if (!cancelled) {
          setProfileLoading(false);
        }
      }
    }

    void loadCustomerProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (
      !recipientName.trim() ||
      !phone.trim() ||
      !deliveryAddress.trim() ||
      !city.trim()
    ) {
      setError('Please complete all required delivery details.');
      return;
    }

    if (!/^01[3-9]\d{8}$/.test(phone.trim())) {
      setError('Enter a valid Bangladeshi mobile number.');
      return;
    }

    setLoading(true);

    try {
      const number = await onPlace({
        recipientName: recipientName.trim(),
        phone: phone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        area: area.trim(),
        city: city.trim(),
        customerNote: customerNote.trim(),
      });

      setOrderNumber(number);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not place your order. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div className="checkout-modal modal-card">
        <button
          className="modal-close"
          onClick={onClose}
          disabled={loading}
          aria-label="Close checkout"
        >
          <X size={19} />
        </button>

        {orderNumber ? (
          <div className="order-success">
            <span><Check size={28} /></span>
            <div className="eyebrow">ORDER PLACED</div>
            <h2>Thank you for shopping thoughtfully.</h2>
            <p>Your UniCraft order has been placed successfully.</p>

            <div className="checkout-total">
              <span>Order number</span>
              <b>{orderNumber}</b>
            </div>

            <p>Payment method: Cash on delivery.</p>

            <button
              className="button button-dark"
              onClick={onClose}
            >
              Continue exploring <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <>
            <div className="eyebrow">ONE LAST LITTLE THING</div>
            <h2>Checkout</h2>
            <p className="checkout-subtitle">
              A few details to get your handmade finds home.
            </p>

            {profileLoading && (
              <p className="checkout-subtitle">
                Loading your saved delivery details...
              </p>
            )}

            <form className="checkout-form" onSubmit={handleSubmit}>
              <label>
                Full name *
                <input
                  value={recipientName}
                  onChange={(event) => setRecipientName(event.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  required
                />
              </label>

              <label>
                Phone number *
                <input
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="01XXXXXXXXX"
                  autoComplete="tel"
                  maxLength={11}
                  required
                />
              </label>

              <label>
                Delivery address *
                <textarea
                  value={deliveryAddress}
                  onChange={(event) => setDeliveryAddress(event.target.value)}
                  placeholder="House, road, building"
                  rows={3}
                  autoComplete="street-address"
                  required
                />
              </label>

              <label>
                Area / District
                <input
                  value={area}
                  onChange={(event) => setArea(event.target.value)}
                  placeholder="e.g. Mirpur, Dhaka"
                />
              </label>

              <label>
                City *
                <input
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder="e.g. Dhaka"
                  required
                />
              </label>

              <label>
                Order note (optional)
                <textarea
                  value={customerNote}
                  onChange={(event) => setCustomerNote(event.target.value)}
                  placeholder="Any delivery instructions?"
                  rows={2}
                />
              </label>

              <div className="payment-title">
                Payment method
              </div>

              <div className="payment-option checked">
                <span><Wallet size={17} /> Cash on delivery</span>
                <Check size={16} />
              </div>

              <div className="checkout-total">
                <span>Order subtotal</span>
                <b>{money(subtotal)}</b>
              </div>

              <div className="checkout-demo-note">
                Pay when your order is delivered. No online payment is required.
                Delivery fee is currently ৳0.
              </div>

              {error && (
                <p role="alert" className="checkout-error">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="button button-dark checkout-button"
                disabled={loading || profileLoading || subtotal <= 0}
              >
                {loading
                  ? 'Placing your order...'
                  : profileLoading
                    ? 'Loading details...'
                    : 'Place order'}
                {!loading && !profileLoading && <ArrowRight size={16} />}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
