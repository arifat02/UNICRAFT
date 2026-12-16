import ArtistApplicationView from './components/artist/ArtistApplicationView';
import CheckoutModal from './components/product/CheckoutModal';
import CartDrawer from './components/product/CartDrawer';
import ProductModal from './components/product/ProductModal';
import ArtistDashboard from './components/artist/ArtistDashboard';
import AdminView from './components/admin/AdminView';
import PasswordRecoveryModal from './components/auth/PasswordRecoveryModal';
import AuthModal from './components/auth/AuthModal';
import { useAuth } from './hooks/useAuth';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabase';
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Bell, Check, ChevronDown, ChevronLeft,
  ChevronRight, CircleHelp, ClipboardList, Clock3, CreditCard, Flower2, Heart,
  Leaf, Menu, Minus, Package, Plus, Search, ShieldCheck, ShoppingBag, SlidersHorizontal,
  Sparkles, Star, Store, Truck, UserRound, Users, Wallet, X, Instagram, Facebook,
  Mail, MapPin, CalendarDays, LayoutDashboard, LogOut, ImagePlus, Trash2,
} from 'lucide-react';

type Product = {
  id: number; name: string; category: string; price: number; creator: string;
  creatorId: number; rating: number; reviews: number; image: string; badge?: string;
  description: string; stock: number; handmade: boolean;
};

type Creator = {
  id: number; name: string; location: string; specialty: string; bio: string;
  image: string; cover: string; verified: boolean; products: number;
};

type CartLine = { productId: number; quantity: number };

type View =
  | 'home'
  | 'shop'
  | 'creators'
  | 'story'
  | 'events'
  | 'creator'
  | 'seller'
  | 'admin'
  | 'apply';

const productsSeed: Product[] = [
  { id: 1, name: 'Sunset Stoneware Vase', category: 'Home Decor', price: 1850, creator: 'Clay & Co.', creatorId: 1, rating: 4.9, reviews: 28, image: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=900&q=85', badge: 'Bestseller', description: 'A hand-shaped stoneware vase with a warm, earthy finish. Each piece has subtle variations that make it one of a kind.', stock: 8, handmade: true },
  { id: 2, name: 'Botanical Soy Candle', category: 'Candles', price: 790, creator: 'The Wicks Studio', creatorId: 2, rating: 4.8, reviews: 41, image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=85', badge: 'Popular', description: 'A slow-burning soy wax candle with a gentle botanical fragrance, hand-poured in a reusable glass vessel.', stock: 14, handmade: true },
  { id: 3, name: 'Woven Jute Wall Basket', category: 'Wall Art', price: 1450, creator: 'Noksha by Rupa', creatorId: 3, rating: 5.0, reviews: 17, image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=85', description: 'A textured wall accent woven from natural jute. Designed to bring a little warmth and craft into your space.', stock: 5, handmade: true },
  { id: 4, name: 'Terracotta Breakfast Bowl', category: 'Pottery', price: 620, creator: 'Clay & Co.', creatorId: 1, rating: 4.7, reviews: 19, image: 'https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?auto=format&fit=crop&w=900&q=85', description: 'A small-batch ceramic bowl finished by hand. Lovely for breakfast, snacks or a thoughtful tabletop display.', stock: 12, handmade: true },
  { id: 5, name: 'Macramé Plant Hanger', category: 'Home Decor', price: 980, creator: 'Noksha by Rupa', creatorId: 3, rating: 4.9, reviews: 32, image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=85', badge: 'Made to order', description: 'A carefully knotted cotton macramé hanger for your favourite indoor plant. Custom lengths are available.', stock: 4, handmade: true },
  { id: 6, name: 'Pressed Flower Journal', category: 'Stationery', price: 540, creator: 'Paperfolk Studio', creatorId: 4, rating: 4.8, reviews: 13, image: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=900&q=85', description: 'A thoughtful journal with a botanical cover and smooth pages for notes, sketches and everyday ideas.', stock: 20, handmade: true },
  { id: 7, name: 'Handwoven Table Runner', category: 'Textiles', price: 2150, creator: 'Shobuj Sutro', creatorId: 5, rating: 4.9, reviews: 22, image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85', description: 'A handwoven cotton table runner that makes everyday meals feel a little more special.', stock: 6, handmade: true },
  { id: 8, name: 'Clay Bead Earrings', category: 'Accessories', price: 450, creator: 'The Little Loom', creatorId: 6, rating: 4.6, reviews: 9, image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85', description: 'Lightweight statement earrings made from individually shaped and painted clay beads.', stock: 16, handmade: true },
];

const creators: Creator[] = [
  { id: 1, name: 'Clay & Co.', location: 'Dhanmondi, Dhaka', specialty: 'Ceramics & pottery', bio: 'Small-batch ceramics shaped slowly, glazed thoughtfully and made for everyday rituals.', image: 'https://images.unsplash.com/photo-1565193298595-6fd176e1a9d1?auto=format&fit=crop&w=500&q=85', cover: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=85', verified: true, products: 12 },
  { id: 2, name: 'The Wicks Studio', location: 'Uttara, Dhaka', specialty: 'Hand-poured candles', bio: 'Beautifully scented, slow-burning candles poured in small batches with care.', image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=500&q=85', cover: 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=1200&q=85', verified: true, products: 9 },
  { id: 3, name: 'Noksha by Rupa', location: 'Mirpur, Dhaka', specialty: 'Woven decor', bio: 'Handwoven details inspired by familiar textures, natural materials and home.', image: 'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=500&q=85', cover: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85', verified: true, products: 15 },
  { id: 4, name: 'Paperfolk Studio', location: 'Chattogram', specialty: 'Paper goods & journals', bio: 'Little paper goods for big ideas: journals, cards and keepsakes made by hand.', image: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=500&q=85', cover: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85', verified: false, products: 7 },
  { id: 5, name: 'Shobuj Sutro', location: 'Sylhet', specialty: 'Handwoven textiles', bio: 'A family-led weaving studio celebrating colour, patience and traditional craft.', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=500&q=85', cover: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85', verified: true, products: 11 },
  { id: 6, name: 'The Little Loom', location: 'Rajshahi', specialty: 'Accessories & jewellery', bio: 'Playful, colourful accessories designed to make everyday outfits feel personal.', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=500&q=85', cover: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1200&q=85', verified: false, products: 8 },
];

const categories = [
  { name: 'All', image: 'https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=500&q=85' },
  { name: 'Home Decor', image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=500&q=85' },
  { name: 'Candles', image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=500&q=85' },
  { name: 'Pottery', image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=500&q=85' },
  { name: 'Textiles', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=500&q=85' },
  { name: 'Accessories', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=500&q=85' },
];

const money = (amount: number) => `৳${amount.toLocaleString('en-BD')}`;

function App() {
  const {
    user,
    role,
    loading: authLoading,
    recoveryMode,
    setRecoveryMode,
    handleAuthenticated,
    signOut,
  } = useAuth();

  const [view, setView] = useState<View>('home');
  const [products, setProducts] = useState<Product[]>(productsSeed);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCreator, setSelectedCreator] = useState<Creator>(creators[0]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const filteredProducts = useMemo(() => {
    let list = products.filter((p) =>
      (selectedCategory === 'All' || p.category === selectedCategory) &&
      `${p.name} ${p.creator} ${p.category}`.toLowerCase().includes(search.toLowerCase())
    );

    if (sort === 'price-low') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-high') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'top-rated') list = [...list].sort((a, b) => b.rating - a.rating);

    return list;
  }, [products, selectedCategory, search, sort]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + (products.find((p) => p.id === item.productId)?.price || 0) * item.quantity,
    0
  );

  const cartProducts = cart
    .map((line) => ({ ...line, product: products.find((p) => p.id === line.productId) }))
    .filter((line) => line.product);

  useEffect(() => {
    const savedCart = localStorage.getItem('unicraft-cart');
    const savedFavorites = localStorage.getItem('unicraft-favorites');

    if (savedCart) setCart(JSON.parse(savedCart));
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
  }, []);

  useEffect(() => {
    localStorage.setItem('unicraft-cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('unicraft-favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const navigate = (next: View) => {
    setView(next);
    setMobileMenu(false);
    setSelectedCategory('All');
    setSearch('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (id: number) => {
    setCart((current) => {
      const existing = current.find((item) => item.productId === id);

      return existing
        ? current.map((item) =>
            item.productId === id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        : [...current, { productId: id, quantity: 1 }];
    });

    setToast('Added to your bag');
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart((current) =>
      current
        .map((item) =>
          item.productId === id
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const toggleFavorite = (id: number) => {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((f) => f !== id)
        : [...current, id]
    );
  };

  const openCreator = (creatorId: number) => {
    const found = creators.find((c) => c.id === creatorId);
    if (found) setSelectedCreator(found);
    navigate('creator');
  };


  return (
    <div className="app-shell">
      <div className="announcement">
        <span>Made slowly. Loved for longer.</span>
        <span className="announcement-right">
          Discover small makers across Bangladesh <ArrowUpRight size={12} />
        </span>
      </div>

      <header className="site-header">
        <button
          className="mobile-menu-button icon-button"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Open menu"
        >
          <Menu />
        </button>

        <button className="brand" onClick={() => navigate('home')} aria-label="Unicraft home">
          <span className="brand-mark"><Flower2 size={25} strokeWidth={1.7} /></span>
          <span className="brand-name">uni<span>craft</span><small>HANDMADE MARKETPLACE</small></span>
        </button>

        <nav className={`main-nav ${mobileMenu ? 'open' : ''}`}>
          <button className={view === 'shop' ? 'active' : ''} onClick={() => navigate('shop')}>Shop</button>
          <button className={view === 'creators' ? 'active' : ''} onClick={() => navigate('creators')}>Meet the makers</button>
          <button className={view === 'story' ? 'active' : ''} onClick={() => navigate('story')}>Our story</button>
          <button className={view === 'events' ? 'active' : ''} onClick={() => navigate('events')}>Events</button>
        </nav>

        <div className="header-actions">
          <label className="header-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (view !== 'shop') setView('shop');
              }}
              placeholder="Search handmade..."
            />
          </label>

          <div className="account-wrap">
         <button
  type="button"
  className="icon-button account-trigger"
  onClick={() => setAccountOpen((open) => !open)}
  aria-label="Account"
>
  <UserRound size={20} />
</button>

           {accountOpen && (
  <div className="account-menu">
    {authLoading ? (
      <div className="account-menu-title">Loading account...</div>
    ) : !user ? (
      <>
        <div className="account-menu-title">Welcome to UniCraft</div>
        <button
          onClick={() => {
            setAuthOpen(true);
            setAccountOpen(false);
          }}
        >
          <UserRound size={16} /> Sign in
        </button>
      </>
    ) : (
      <>
        <div className="account-menu-title">
          {user.email || 'Your account'}
        </div>

        <div className="account-menu-title">
          Signed in as {role}
        </div>

        {role === 'artist' && (
          <button onClick={() => {
            navigate('seller');
            setAccountOpen(false);
          }}>
            <Store size={16} /> Artist dashboard
          </button>
        )}

        {role === 'admin' && (
          <button onClick={() => {
            navigate('admin');
            setAccountOpen(false);
          }}>
            <LayoutDashboard size={16} /> Admin dashboard
          </button>
        )}

        <button
          onClick={async () => {
            try {
              await signOut();
              navigate('home');
              setAccountOpen(false);
              setToast('You have signed out.');
            } catch {
              setToast('Could not sign out. Please try again.');
            }
          }}
        >
          <LogOut size={16} /> Sign out
        </button>
      </>
    )}
  </div>
)}
          </div>

          <button className="bag-button" onClick={() => setCartOpen(true)} aria-label="Shopping bag">
            <ShoppingBag size={19} /><span>Bag</span><b>{cartCount}</b>
          </button>

          <button className="sell-link" onClick={() => navigate('apply')}>
            Apply to collaborate <ArrowUpRight size={14} />
          </button>
        </div>
      </header>

      <main>
        {view === 'home' && (
          <HomeView
            onNavigate={navigate}
            onCategory={(cat) => { setSelectedCategory(cat); navigate('shop'); }}
            onProduct={setSelectedProduct}
            onCreator={openCreator}
            onAdd={addToCart}
          />
        )}

        {view === 'shop' && (
          <ShopView
            products={filteredProducts}
            selectedCategory={selectedCategory}
            setCategory={setSelectedCategory}
            search={search}
            setSearch={setSearch}
            sort={sort}
            setSort={setSort}
            onProduct={setSelectedProduct}
            onAdd={addToCart}
            favorites={favorites}
            onFavorite={toggleFavorite}
          />
        )}

        {view === 'creators' && (
          <CreatorsView
            onCreator={openCreator}
            onApply={() => navigate('apply')}
          />
        )}

        {view === 'creator' && (
          <CreatorView
            creator={selectedCreator}
            products={products.filter((p) => p.creatorId === selectedCreator.id)}
            onProduct={setSelectedProduct}
            onAdd={addToCart}
          />
        )}

        {view === 'story' && <StoryView onNavigate={navigate} />}
        {view === 'events' && <EventsView />}

        {view === 'apply' && <ArtistApplicationView />}

        {view === 'seller' && (
         <ArtistDashboard userId={user?.id ?? ''} />
        )}

        {view === 'admin' && (
         <AdminView
  productCount={products.length}
  orders={Math.max(0, 12 + cartCount - 1)}
/>
        )}
      </main>

      <Footer onNavigate={navigate} onSell={() => navigate('apply')} />

      {cartOpen && (
        <CartDrawer
          lines={cartProducts}
          subtotal={subtotal}
          onClose={() => setCartOpen(false)}
          onQuantity={updateQuantity}
          onCheckout={() => {
            setCartOpen(false);
            setCheckoutOpen(true);
            setOrderPlaced(false);
          }}
        />
      )}

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          creator={creators.find((c) => c.id === selectedProduct.creatorId)}
          onClose={() => setSelectedProduct(null)}
          onAdd={() => addToCart(selectedProduct.id)}
          onCreator={openCreator}
        />
      )}

      {checkoutOpen && (
        <CheckoutModal
          subtotal={subtotal}
          orderPlaced={orderPlaced}
          onClose={() => setCheckoutOpen(false)}
          onPlace={() => { setOrderPlaced(true); setCart([]); }}
        />
      )}

     {authOpen && (
  <AuthModal
    onClose={() => setAuthOpen(false)}
    onAuthenticated={async (userId) => {
      const userRole = await handleAuthenticated(userId);

      if (userRole === 'admin') {
        navigate('admin');
      } else if (userRole === 'artist') {
        navigate('seller');
      } else {
        navigate('home');
      }

      setAuthOpen(false);
      setAccountOpen(false);
      setToast('Welcome to UniCraft!');
    }}
  />
)}

    
      {toast && <div className="toast"><Check size={16} />{toast}</div>}
    </div>
  );
}


function SectionHeading({ eyebrow, title, link, onLink }: { eyebrow: string; title: string; link?: string; onLink?: () => void }) {
  return (
    <div className="section-heading">
      <div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2></div>
      {link && <button className="text-link" onClick={onLink}>{link}<ArrowRight size={16} /></button>}
    </div>
  );
}

function HomeView({ onNavigate, onCategory, onProduct, onCreator, onAdd }: { onNavigate: (v: View) => void; onCategory: (s: string) => void; onProduct: (p: Product) => void; onCreator: (id: number) => void; onAdd: (id: number) => void }) {
  return <>
    <section className="hero-section container">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-line" />A marketplace with a human touch</div>
        <h1>Find things<br />made with <em>heart.</em></h1>
        <p>Thoughtful pieces, made by creative hands. Discover the makers, stories and little details behind things worth keeping.</p>
        <div className="hero-actions">
          <button className="button button-dark" onClick={() => onNavigate('shop')}>Explore the collection <ArrowRight size={17} /></button>
          <button className="button button-plain" onClick={() => onNavigate('creators')}>Meet our makers <ArrowUpRight size={16} /></button>
        </div>
        <div className="hero-proof">
          <div className="avatar-stack"><img src={creators[0].image} /><img src={creators[2].image} /><img src={creators[3].image} /></div>
          <span><b>Independent creators</b><small>Real people. Original pieces.</small></span>
          <span className="hero-proof-divider" />
          <span className="rating-proof"><Star size={14} fill="currentColor" /> 4.9/5 <small>maker-loved finds</small></span>
        </div>
      </div>
      <div className="hero-visual">
        <div className="hero-image-main"><img src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1100&q=90" alt="Handmade objects and home decor" /></div>
        <div className="hero-image-small"><img src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=600&q=85" alt="Handmade ceramic pottery" /></div>
        <div className="hero-stamp"><span>THE ART OF</span><Flower2 size={22} /><b>MADE<br />BY HAND</b></div>
        <div className="hero-note"><span className="note-dot" />A little more meaningful</div>
      </div>
    </section>

    <div className="trust-strip">
      <div><ShieldCheck size={20} /><span><b>Verified makers</b><small>Know who made it</small></span></div>
      <div><HandmadeMark /><span><b>Made by hand</b><small>Not mass-produced</small></span></div>
      <div><Truck size={20} /><span><b>Thoughtful delivery</b><small>From maker to you</small></span></div>
      <div><Heart size={20} /><span><b>Made to be kept</b><small>Buy less, love longer</small></span></div>
    </div>

    <section className="container section-block">
      <SectionHeading eyebrow="Browse by feeling" title="A little something for every corner" link="View all categories" onLink={() => onNavigate('shop')} />
      <div className="category-grid">
        {categories.slice(1).map((cat) => (
          <button className="category-card" key={cat.name} onClick={() => onCategory(cat.name)}>
            <div className="category-image"><img src={cat.image} alt={cat.name} /><span><ArrowUpRight size={17} /></span></div>
            <b>{cat.name}</b><small>Explore collection</small>
          </button>
        ))}
      </div>
    </section>

    <section className="container section-block featured-block">
      <SectionHeading eyebrow="Picked with care" title="Pieces you'll want to keep" link="Shop everything" onLink={() => onNavigate('shop')} />
      <div className="product-grid">{productsSeed.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} onProduct={onProduct} onAdd={onAdd} />)}</div>
    </section>

    <section className="maker-feature container">
      <div className="maker-feature-image">
        <img src="https://images.unsplash.com/photo-1565193298595-6fd176e1a9d1?auto=format&fit=crop&w=1000&q=90" alt="Artisan shaping a handmade ceramic piece" />
        <div className="image-caption"><span>IN THE MAKER'S STUDIO</span><b>Every piece has a process.</b></div>
      </div>
      <div className="maker-feature-copy">
        <div className="eyebrow">More than just a product</div>
        <h2>Behind every handmade piece is a pair of hands, and a story.</h2>
        <p>We bring independent makers and thoughtful buyers together. From the first sketch to the final finish, every object carries a little bit of its maker with it.</p>
        <button className="button button-outline" onClick={() => onNavigate('story')}>Get to know Unicraft <ArrowRight size={16} /></button>
        <div className="maker-signature">Made with care, <span>always.</span></div>
      </div>
    </section>

    <section className="container section-block makers-section">
      <SectionHeading eyebrow="People behind the pieces" title="Meet the makers" link="Meet all creators" onLink={() => onNavigate('creators')} />
      <div className="creator-mini-grid">
        {creators.slice(0, 4).map((c) => (
          <button className="creator-mini" key={c.id} onClick={() => onCreator(c.id)}>
            <img src={c.image} alt={c.name} />
            <span><b>{c.name}{c.verified && <BadgeCheck size={14} />}</b><small>{c.specialty}</small><em>{c.location}</em></span>
            <ArrowUpRight size={17} />
          </button>
        ))}
      </div>
    </section>

    <section className="newsletter-section">
      <div className="newsletter-inner container">
        <div><div className="eyebrow">A note from Unicraft</div><h2>Good things, made by good people.</h2><p>Get first dibs on new makers, limited pieces and little stories from the world of handmade.</p></div>
        <Newsletter />
      </div>
    </section>
  </>;
}

function HandmadeMark() {
  return <span className="handmade-mark"><Sparkles size={20} /></span>;
}

function ProductCard({ product, onProduct, onAdd, compact = false, favorite, onFavorite }: { product: Product; onProduct: (p: Product) => void; onAdd: (id: number) => void; compact?: boolean; favorite?: boolean; onFavorite?: (id: number) => void }) {
  return (
    <article className={`product-card ${compact ? 'compact' : ''}`}>
      <div className="product-image-wrap">
        <button className="product-image-button" onClick={() => onProduct(product)}><img src={product.image} alt={product.name} loading="lazy" /></button>
        {product.badge && <span className="product-badge">{product.badge}</span>}
        {onFavorite && <button className={`favorite-button ${favorite ? 'is-favorite' : ''}`} onClick={() => onFavorite(product.id)} aria-label="Save to wishlist"><Heart size={17} fill={favorite ? 'currentColor' : 'none'} /></button>}
        <button className="quick-add" onClick={() => onAdd(product.id)}><Plus size={16} /><span>Quick add</span></button>
      </div>
      <div className="product-info">
        <div className="product-meta"><span>{product.category}</span><span className="product-rating"><Star size={12} fill="currentColor" /> {product.rating.toFixed(1)} <i>({product.reviews})</i></span></div>
        <button className="product-name" onClick={() => onProduct(product)}>{product.name}</button>
        <div className="product-bottom"><span className="product-creator">by {product.creator}</span><b>{money(product.price)}</b></div>
      </div>
    </article>
  );
}

function ShopView({ products, selectedCategory, setCategory, search, setSearch, sort, setSort, onProduct, onAdd, favorites, onFavorite }: { products: Product[]; selectedCategory: string; setCategory: (s: string) => void; search: string; setSearch: (s: string) => void; sort: string; setSort: (s: string) => void; onProduct: (p: Product) => void; onAdd: (id: number) => void; favorites: number[]; onFavorite: (id: number) => void }) {
  return (
    <div className="container page-container">
      <div className="page-intro shop-intro"><div className="eyebrow">The Unicraft collection</div><h1>Good things, <em>made by hand.</em></h1><p>One-of-a-kind details, thoughtful materials and pieces with a story.</p></div>
      <div className="shop-toolbar">
        <div className="shop-count">Showing <b>{products.length}</b> thoughtfully made pieces</div>
        <div className="shop-tools">
          <label className="shop-search"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Find your something..." /></label>
          <label className="sort-select"><SlidersHorizontal size={15} /><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="top-rated">Top rated</option></select><ChevronDown size={14} /></label>
        </div>
      </div>
      <div className="filter-row">{['All', 'Home Decor', 'Candles', 'Wall Art', 'Pottery', 'Stationery', 'Textiles', 'Accessories'].map((cat) => <button key={cat} className={selectedCategory === cat ? 'selected' : ''} onClick={() => setCategory(cat)}>{cat}</button>)}</div>
      {products.length ? (
        <div className="product-grid shop-product-grid">{products.map((p) => <ProductCard key={p.id} product={p} onProduct={onProduct} onAdd={onAdd} favorite={favorites.includes(p.id)} onFavorite={onFavorite} />)}</div>
      ) : (
        <div className="empty-state"><Search size={30} /><h3>No pieces found just yet</h3><p>Try another search or choose a different category.</p><button className="button button-outline" onClick={() => { setSearch(''); setCategory('All'); }}>Clear filters</button></div>
      )}
    </div>
  );
}

function CreatorsView({ onCreator, onApply }: { onCreator: (id: number) => void; onApply: () => void }) {
  return (
    <div className="container page-container">
      <div className="page-intro creator-intro"><div className="eyebrow">Meet the people behind the pieces</div><h1>Small studios.<br /><em>Big heart.</em></h1><p>Get to know the independent makers bringing thoughtful, handmade things into the world.</p></div>
      <div className="creator-feature-banner"><img src="https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1500&q=85" alt="A maker working in a creative studio" /><div><span>THE UNICRAFT COMMUNITY</span><h2>Made in small batches,<br />with a whole lot of care.</h2></div></div>
      <div className="creator-directory-heading"><div><div className="eyebrow">Our creative community</div><h2>Find your favourite maker</h2></div><span>{creators.length} studios</span></div>
      <div className="creator-directory">
        {creators.map((c) => (
          <button className="creator-card" key={c.id} onClick={() => onCreator(c.id)}>
            <div className="creator-card-cover"><img src={c.cover} alt="" /><span><ArrowUpRight size={17} /></span></div>
            <div className="creator-card-body">
              <img className="creator-avatar" src={c.image} alt={c.name} />
              <div className="creator-card-name">{c.name} {c.verified && <BadgeCheck size={16} />}</div>
              <div className="creator-specialty">{c.specialty}</div>
              <p>{c.bio}</p>
              <div className="creator-card-foot"><span><MapPin size={13} />{c.location}</span><b>{c.products} pieces <ArrowRight size={14} /></b></div>
            </div>
          </button>
        ))}
      </div>
      <div className="join-maker-cta">
        <div>
          <div className="eyebrow">Are you a maker?</div>
          <h2>Your work deserves a wider audience.</h2>
          <p>Apply to collaborate with UniCraft and let more people discover your work.</p>
        </div>
        <button className="button button-dark" onClick={onApply}>Apply to collaborate <ArrowRight size={16} /></button>
      </div>
    </div>
  );
}

function CreatorView({ creator, products, onProduct, onAdd }: { creator: Creator; products: Product[]; onProduct: (p: Product) => void; onAdd: (id: number) => void }) {
  return (
    <div className="container page-container">
      <button className="back-link" onClick={() => window.history.length > 1 ? window.history.back() : window.scrollTo({ top: 0 })}><ChevronLeft size={15} /> Back to makers</button>
      <div className="creator-store-cover"><img src={creator.cover} alt={`${creator.name} studio`} /><div className="creator-store-overlay"><div><div className="eyebrow">A creator's corner</div><h1>{creator.name}</h1><p>{creator.specialty} · {creator.location}</p></div><span className="verified-pill"><BadgeCheck size={14} /> {creator.verified ? 'Verified creator' : 'Community creator'}</span></div></div>
      <div className="creator-store-about"><img src={creator.image} alt={creator.name} /><div><h2>A little about the maker</h2><p>{creator.bio} Every item is made with intention, in small batches and with a focus on details that matter.</p></div><div className="creator-store-stats"><span><b>{creator.products}</b><small>Pieces made</small></span><span><b>4.9</b><small>Average rating</small></span></div></div>
      <div className="section-heading store-products-heading"><div><div className="eyebrow">Made in this studio</div><h2>Shop {creator.name}</h2></div><span className="muted-text">{products.length} products</span></div>
      {products.length ? <div className="product-grid">{products.map((p) => <ProductCard key={p.id} product={p} onProduct={onProduct} onAdd={onAdd} />)}</div> : <div className="empty-state"><Package size={28} /><h3>New pieces are on the way</h3><p>This maker is preparing their next collection.</p></div>}
    </div>
  );
}

function StoryView({ onNavigate }: { onNavigate: (v: View) => void }) {
  return (
    <div className="story-page">
      <div className="container page-container">
        <div className="page-intro story-intro"><div className="eyebrow">A marketplace with meaning</div><h1>We believe in the beauty of <em>made by hand.</em></h1><p>Unicraft is a home for handmade, home decor and gift items made by creative people.</p></div>
        <div className="story-hero-image"><img src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1600&q=90" alt="A creative maker's working table" /></div>
        <div className="story-columns"><div><div className="eyebrow">Why we started</div><h2>Creative people need a place to be seen. Buyers need one place to find them.</h2></div><div><p>Talented makers often have no easy way to showcase their work or grow a small business. At the same time, handmade finds are scattered across social pages and small shops.</p><p>Unicraft brings those worlds together: one thoughtful marketplace where creators can show their work, buyers can discover something special, and every purchase supports a real person.</p></div></div>
        <div className="story-values"><div><span>01</span><h3>Celebrate creativity</h3><p>Make room for independent makers, new ideas and traditional skills.</p></div><div><span>02</span><h3>Shop with confidence</h3><p>Clear creator profiles, honest product details and customer reviews.</p></div><div><span>03</span><h3>Keep craft thriving</h3><p>Give handmade businesses more visibility and a way to grow.</p></div></div>
        <div className="story-cta"><h2>Find something that feels like you.</h2><button className="button button-dark" onClick={() => onNavigate('shop')}>Explore handmade <ArrowRight size={16} /></button></div>
      </div>
    </div>
  );
}

function EventsView() {
  return (
    <div className="container page-container">
      <div className="page-intro events-intro"><div className="eyebrow">Beyond the screen</div><h1>Come meet the makers <em>in person.</em></h1><p>Pop-up stalls, craft fairs and little moments to discover the people behind the pieces.</p></div>
      <div className="events-feature"><img src="https://images.unsplash.com/photo-1517457373958-b7rijkf82525?auto=format&fit=crop&w=1500&q=85" alt="Craft market stalls" /><div className="events-feature-copy"><span className="event-label">COMMUNITY NOTE</span><h2>Our next makers' market is taking shape.</h2><p>We are working with local creators on a space to meet, browse, learn and shop handmade in person.</p><div className="event-info"><span><CalendarDays size={16} /> Date to be announced</span><span><MapPin size={16} /> Dhaka, Bangladesh</span></div><button className="button button-dark" onClick={() => alert('Event announcements will be shared here soon.')}>Notify me when announced <Bell size={15} /></button></div></div>
      <div className="offline-cards"><div><Store size={22} /><h3>Pop-up stalls</h3><p>Meet makers and explore their collections up close.</p></div><div><Package size={22} /><h3>Pickup points</h3><p>Convenient collection options for your favourite finds.</p></div><div><Users size={22} /><h3>Creator showcases</h3><p>Discover new talent and the stories behind their work.</p></div></div>
    </div>
  );
}


function Newsletter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  return (
    <form className="newsletter-form" onSubmit={(e) => { e.preventDefault(); if (email.includes('@')) setSubscribed(true); }}>
      <div className="newsletter-input"><Mail size={16} /><input type="email" required placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} /><button type="submit"><ArrowRight size={17} /></button></div>
      <small>{subscribed ? 'You’re on the list — thank you!' : 'A thoughtful note now and then. No clutter, ever.'}</small>
    </form>
  );
}

function Footer({ onNavigate, onSell }: { onNavigate: (v: View) => void; onSell: () => void }) {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand-col">
          <button className="brand footer-brand" onClick={() => onNavigate('home')}><span className="brand-mark"><Flower2 size={25} /></span><span className="brand-name">uni<span>craft</span><small>HANDMADE MARKETPLACE</small></span></button>
          <p>A home for handmade, home decor and gift items made by creative people.</p>
          <div className="social-links"><a href="https://www.instagram.com/" aria-label="Instagram" target="_blank" rel="noreferrer"><Instagram size={17} /></a><a href="https://www.facebook.com/" aria-label="Facebook" target="_blank" rel="noreferrer"><Facebook size={17} /></a></div>
        </div>
        <div className="footer-link-col"><b>Explore</b><button onClick={() => onNavigate('shop')}>Shop all</button><button onClick={() => onNavigate('creators')}>Meet the makers</button><button onClick={() => onNavigate('events')}>Events & pop-ups</button><button onClick={() => onNavigate('story')}>Our story</button></div>
        <div className="footer-link-col"><b>For creators</b><button onClick={onSell}>Apply to collaborate</button><button onClick={onSell}>Become a UniCraft artist</button><button onClick={onSell}>How it works</button></div>
        <div className="footer-link-col"><b>Need a hand?</b><a href="mailto:hello@unicraft.example">Contact us</a><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Shipping & delivery</button><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>FAQs</button></div>
      </div>
      <div className="container footer-bottom"><span>© 2026 Unicraft. Made with care in Bangladesh.</span><span>Thoughtfully made. Thoughtfully found.</span></div>
    </footer>
  );
}

export default App;
