import { useState } from 'react';
import {
  ArrowRight,
  Check,
  CreditCard,
  Wallet,
  X,
} from 'lucide-react';
const money = (amount: number) => `৳${amount.toLocaleString('en-BD')}`;
function CheckoutModal({ subtotal, orderPlaced, onClose, onPlace }: { subtotal: number; orderPlaced: boolean; onClose: () => void; onPlace: () => void }) {
  const [payment, setPayment] = useState('cod');

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="checkout-modal modal-card">
        <button className="modal-close" onClick={onClose}><X size={19} /></button>
        {orderPlaced ? (
          <div className="order-success">
            <span><Check size={28} /></span>
            <div className="eyebrow">ORDER RECEIVED</div>
            <h2>Thank you for shopping thoughtfully.</h2>
            <p>Your demo order has been placed. In a live Unicraft store, you would receive an order confirmation and tracking updates here.</p>
            <button className="button button-dark" onClick={onClose}>Continue exploring <ArrowRight size={16} /></button>
          </div>
        ) : (
          <>
            <div className="eyebrow">ONE LAST LITTLE THING</div>
            <h2>Checkout</h2>
            <p className="checkout-subtitle">A few details to get your handmade finds home.</p>
            <div className="checkout-form">
              <label>Full name<input placeholder="Your name" /></label>
              <label>Phone number<input placeholder="01XXXXXXXXX" /></label>
              <label>Delivery address<textarea placeholder="House, road, area, city" rows={3} /></label>
              <div className="payment-title">Choose a payment method</div>
              <label className={`payment-option ${payment === 'cod' ? 'checked' : ''}`}><input type="radio" name="payment" value="cod" checked={payment === 'cod'} onChange={() => setPayment('cod')} /><span><Wallet size={17} /> Cash on delivery</span><Check size={16} /></label>
              <label className={`payment-option ${payment === 'bkash' ? 'checked' : ''}`}><input type="radio" name="payment" value="bkash" checked={payment === 'bkash'} onChange={() => setPayment('bkash')} /><span><CreditCard size={17} /> bKash <small>Demo option</small></span><Check size={16} /></label>
              <label className={`payment-option ${payment === 'nagad' ? 'checked' : ''}`}><input type="radio" name="payment" value="nagad" checked={payment === 'nagad'} onChange={() => setPayment('nagad')} /><span><CreditCard size={17} /> Nagad <small>Demo option</small></span><Check size={16} /></label>
              <div className="checkout-total"><span>Order subtotal</span><b>{money(subtotal)}</b></div>
              <div className="checkout-demo-note">Demo checkout only. No payment will be collected.</div>
              <button className="button button-dark checkout-button" onClick={onPlace}>Place demo order <ArrowRight size={16} /></button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
export default CheckoutModal;