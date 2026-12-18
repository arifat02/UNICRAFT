
import {
  ArrowUpRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';

type Product = {
  id: number | string;
  name: string;
  category: string;
  price: number;
  creator: string;
  creatorId: number | string;
  rating: number;
  reviews: number;
  image: string;
  badge?: string;
  description: string;
  stock: number;
  handmade: boolean;
};

type Creator = {
  id: number | string;
  name: string;
  location: string;
  specialty: string;
  bio: string;
  image: string;
  cover: string;
  verified: boolean;
  products: number;
};

type ProductModalProps = {
  product: Product;
  creator?: Creator;
  quantity: number;
  onClose: () => void;
  onAdd: () => void;
  onQuantity: (delta: number) => void;
  onCreator: (id: number | string) => void;
};

const money = (amount: number) =>
  `৳${amount.toLocaleString('en-BD')}`;

export default function ProductModal({
  product,
  creator,
  quantity,
  onClose,
  onAdd,
  onQuantity,
  onCreator,
}: ProductModalProps) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="product-modal modal-card">
        <button className="modal-close" onClick={onClose}>
          <X size={19} />
        </button>

        <div className="product-modal-image">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-modal-content">
          <div className="eyebrow">
            {product.category} · Handmade with care
          </div>

          <h2>{product.name}</h2>

          <div className="modal-rating">
            <Star size={14} fill="currentColor" />
            {product.rating ? product.rating.toFixed(1) : 'New'}
            <span>({product.reviews} reviews)</span>
          </div>

          <div className="modal-price">{money(product.price)}</div>

          <p>{product.description}</p>

          <div className="modal-maker">
            <img
              src={
                creator?.image ||
                'https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=100&q=80'
              }
              alt=""
            />

            <div>
              <small>MADE BY</small>
              <b>{product.creator}</b>
            </div>

            {creator && (
              <button
                onClick={() => {
                  onClose();
                  onCreator(creator.id);
                }}
              >
                Visit shop <ArrowUpRight size={14} />
              </button>
            )}
          </div>

          <div className="availability">
            <span className="availability-dot" />
            {product.stock > 0
              ? `${product.stock} available`
              : 'Out of stock'}
            <span>·</span>
            Ships from Bangladesh
          </div>

          {quantity > 0 ? (
            <div
              className="modal-quantity-control"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                padding: '12px 16px',
                border: '1px solid #ded8ce',
                borderRadius: '8px',
              }}
            >
              <div>
                <b>In your bag</b>
                <div style={{ fontSize: '12px', opacity: 0.7 }}>
                  {quantity} {quantity === 1 ? 'item' : 'items'} added
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                }}
              >
                <button
                  type="button"
                  onClick={() => onQuantity(-1)}
                  aria-label="Remove one item"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '34px',
                    height: '34px',
                    border: '1px solid #ded8ce',
                    borderRadius: '6px',
                    background: 'transparent',
                    cursor: 'pointer',
                  }}
                >
                  <Minus size={16} />
                </button>

                <b style={{ minWidth: '16px', textAlign: 'center' }}>
                  {quantity}
                </b>

                <button
                  type="button"
                  onClick={() => onQuantity(1)}
                  disabled={quantity >= product.stock}
                  aria-label="Add one more item"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '34px',
                    height: '34px',
                    border: '1px solid #ded8ce',
                    borderRadius: '6px',
                    background: 'transparent',
                    cursor: quantity >= product.stock ? 'not-allowed' : 'pointer',
                    opacity: quantity >= product.stock ? 0.4 : 1,
                  }}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          ) : (
            <button
              className="button button-dark modal-add-button"
              onClick={onAdd}
              disabled={product.stock <= 0}
            >
              {product.stock > 0 ? 'Add to bag' : 'Out of stock'}
              <ShoppingBag size={17} />
            </button>
          )}

          <div className="modal-footnote">
            <ShieldCheck size={14} />
            Thoughtful purchase. Directly supports an independent maker.
          </div>
        </div>
      </div>
    </div>
  );
}
