import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingBag, Heart, Search, Mic, ArrowRight, Sparkles, MapPin, Phone, 
  X, Check, RotateCcw, Play, MessageSquare, ExternalLink, Calendar, 
  Trash2, Plus, Edit2, TrendingUp, DollarSign, Award, Percent, ChevronRight, 
  ChevronLeft, FileText, Send, HelpCircle, Download, CheckCircle2, UserCheck,
  Upload, Image, Share2, Copy
} from 'lucide-react';
import { translations } from './lib/translations';
import QRCode from './components/QRCode';
import { Product, CartItem, Order, Customer, Offer, ChatMessage, Color } from './types';
import LuxuryWelcomeGate from './components/LuxuryWelcomeGate';

// Helper to play an ultra-soft luxury click sound using Web Audio API
const playSoftClick = () => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1100, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(350, ctx.currentTime + 0.035);
    
    // Incredibly soft elegant tactile click volume (0.008 is extremely soft and premium)
    gainNode.gain.setValueAtTime(0.008, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.045);
  } catch (err) {
    // Avoid blocking if browser policies reject immediate context creation
  }
};

export default function App() {
  // Locale State
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const t = translations[lang];

  // Entry State
  const [hasEntered, setHasEntered] = useState(false);

  // UI State
  const [activeTab, setActiveTab] = useState<'all' | 'men' | 'women' | 'kids' | 'festival'>('all');
  const [filterType, setFilterType] = useState<'all' | 'trending' | 'bestseller' | 'new' | 'offers'>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [shareProduct, setShareProduct] = useState<Product | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Core Data Stores
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [salesReport, setSalesReport] = useState<any>(null);

  // Form & Interaction States
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState<Color | null>(null);
  const [threeSixtyIndex, setThreeSixtyIndex] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  // Review Form
  const [newReviewName, setNewReviewName] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);

  // Checkout Form
  const [checkoutName, setCheckoutName] = useState('');
  const [checkoutEmail, setCheckoutEmail] = useState('');
  const [checkoutPhone, setCheckoutPhone] = useState('');
  const [checkoutAddress, setCheckoutAddress] = useState('');
  const [checkoutCity, setCheckoutCity] = useState('');
  const [checkoutPostalCode, setCheckoutPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'NetBanking' | 'COD'>('UPI');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  // Tracking State
  const [trackingIdInput, setTrackingIdInput] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [returnExchangeType, setReturnExchangeType] = useState<'return' | 'exchange' | null>(null);
  const [returnReason, setReturnReason] = useState('');

  // Admin Form States
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [adminSelectedTab, setAdminSelectedTab] = useState<'products' | 'orders' | 'customers' | 'offers' | 'analytics'>('products');

  // AI Chat Messages
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', content: t.aiGreeting, timestamp: new Date().toLocaleTimeString() }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  // Load Initial Data
  useEffect(() => {
    fetchProducts();
    fetchOffers();
    fetchOrders();
    fetchCustomers();
    fetchSalesReport();
  }, []);

  // Global click sound feedback (Soft elegant tone on interactive element click)
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      
      const isInteractive = target.closest('button, a, input, select, textarea, [role="button"], .cursor-pointer');
      if (isInteractive) {
        playSoftClick();
      }
    };

    document.addEventListener('click', handleGlobalClick, { capture: true, passive: true });
    return () => {
      document.removeEventListener('click', handleGlobalClick, { capture: true });
    };
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data);

        // Auto-select product from URL query parameter (e.g. ?product=prod-1)
        const params = new URLSearchParams(window.location.search);
        const urlProductId = params.get('product');
        if (urlProductId) {
          const matched = data.find((p: any) => p.id === urlProductId);
          if (matched) {
            setSelectedProduct(matched);
            if (matched.colors && matched.colors.length > 0) {
              setSelectedColor(matched.colors[0]);
            }
            if (matched.sizes && matched.sizes.length > 0) {
              setSelectedSize(matched.sizes[0]);
            }
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchOffers = async () => {
    try {
      const res = await fetch('/api/offers');
      if (res.ok) setOffers(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) setOrders(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchCustomers = async () => {
    try {
      const res = await fetch('/api/customers');
      if (res.ok) setCustomers(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchSalesReport = async () => {
    try {
      const res = await fetch('/api/sales-report');
      if (res.ok) setSalesReport(await res.json());
    } catch (e) { console.error(e); }
  };

  // Add to Bag / Wishlist Handlers
  const handleAddToCart = (product: Product, size: string, color: Color) => {
    if (!size) {
      alert("Please select a size first");
      return;
    }
    const existing = cart.find(
      item => item.product.id === product.id && 
              item.selectedSize === size && 
              item.selectedColor.name === color.name
    );
    if (existing) {
      setCart(cart.map(item => 
        (item.product.id === product.id && item.selectedSize === size && item.selectedColor.name === color.name)
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1, selectedSize: size, selectedColor: color }]);
    }
  };

  const toggleWishlist = (product: Product) => {
    const isFav = wishlist.some(p => p.id === product.id);
    if (isFav) {
      setWishlist(wishlist.filter(p => p.id !== product.id));
    } else {
      setWishlist([...wishlist, product]);
    }
  };

  // AI Voice and Search Handlers
  const startSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice speech recognition is not supported in this browser version. Try using Chrome or Safari.");
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = lang === 'en' ? 'en-US' : 'hi-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    setIsListening(true);
    rec.start();

    rec.onresult = (event: any) => {
      const resultText = event.results[0][0].transcript;
      setSearchQuery(resultText);
      setChatInput(resultText);
      setIsListening(false);
      // Automatically open assistant if speaking to recommend items
      setIsChatOpen(true);
      handleSendChatMessage(resultText);
    };

    rec.onerror = () => {
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
    };
  };

  const handleSendChatMessage = async (msgOverride?: string) => {
    const text = msgOverride || chatInput;
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString()
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!msgOverride) setChatInput('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: [] })
      });
      if (res.ok) {
        const data = await res.json();
        const recProducts = data.recommendedProductIds 
          ? products.filter((p: Product) => data.recommendedProductIds.includes(p.id))
          : [];

        const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString(),
          recommendedProducts: recProducts
        };
        setChatMessages(prev => [...prev, aiMsg]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsTyping(false);
    }
  };

  // Checkout and Promo Codes
  const applyPromoCode = () => {
    const found = offers.find(o => o.code.toUpperCase() === appliedPromo.toUpperCase() && o.isActive);
    if (found) {
      const sub = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
      setDiscountAmount(Math.round(sub * (found.discountPercent / 100)));
      alert(`Success! Promo code applied: ${found.title} (${found.discountPercent}% off)`);
    } else {
      alert("Invalid or expired promo code.");
    }
  };

  const submitCheckoutOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    const orderPayload = {
      customerName: checkoutName,
      email: checkoutEmail,
      phone: checkoutPhone,
      address: checkoutAddress,
      city: checkoutCity,
      postalCode: checkoutPostalCode,
      items: cart.map(item => ({
        productId: item.product.id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        size: item.selectedSize,
        color: item.selectedColor.name
      })),
      totalAmount: subtotal - discountAmount,
      paymentMethod
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      if (res.ok) {
        const newOrder = await res.ok ? await res.json() : null;
        setPlacedOrder(newOrder);
        setCart([]);
        setDiscountAmount(0);
        setAppliedPromo('');
        fetchSalesReport();
        fetchOrders();
        fetchCustomers();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Tracking orders
  const handleTrackOrder = () => {
    const found = orders.find(o => o.id.toUpperCase() === trackingIdInput.toUpperCase() || o.trackingNumber === trackingIdInput);
    if (found) {
      setTrackedOrder(found);
    } else {
      alert("No active order found with this Reference/Tracking number.");
    }
  };

  const submitReturnExchange = async () => {
    if (!trackedOrder) return;
    try {
      const res = await fetch(`/api/orders/${trackedOrder.id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: returnExchangeType, reason: returnReason })
      });
      if (res.ok) {
        alert(`${returnExchangeType === 'return' ? 'Return' : 'Exchange'} request submitted successfully.`);
        setTrackedOrder(await res.json());
        setReturnExchangeType(null);
        setReturnReason('');
        fetchOrders();
      }
    } catch (e) { console.error(e); }
  };

  // Add Custom Patron Review
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !newReviewName.trim() || !newReviewComment.trim()) return;

    try {
      const res = await fetch(`/api/reviews/${selectedProduct.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newReviewName,
          rating: newReviewRating,
          comment: newReviewComment
        })
      });
      if (res.ok) {
        const updatedProd = await res.json();
        setProducts(products.map(p => p.id === updatedProd.id ? updatedProd : p));
        setSelectedProduct(updatedProd);
        setNewReviewName('');
        setNewReviewComment('');
        setNewReviewRating(5);
        alert("Thank you for your valuable feedback!");
      }
    } catch (e) { console.error(e); }
  };

  // Admin Dashboard Tools
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const isNew = !editingProduct.id;
    const url = isNew ? '/api/products' : `/api/products/${editingProduct.id}`;
    const method = isNew ? 'POST' : 'PUT';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingProduct)
      });
      if (res.ok) {
        alert("Product saved successfully.");
        setEditingProduct(null);
        fetchProducts();
      }
    } catch (e) { console.error(e); }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to retire this product from the atelier collection?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        alert("Product retired.");
        fetchProducts();
      }
    } catch (e) { console.error(e); }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        alert("Order status updated.");
        fetchOrders();
        fetchSalesReport();
      }
    } catch (e) { console.error(e); }
  };

  // 360 Spin logic
  useEffect(() => {
    let interval: any;
    if (isSpinning && selectedProduct) {
      interval = setInterval(() => {
        setThreeSixtyIndex(prev => (prev + 1) % selectedProduct.threeSixtyImages.length);
      }, 300);
    }
    return () => clearInterval(interval);
  }, [isSpinning, selectedProduct]);

  // Filtering Logic
  const filteredProducts = products.filter(p => {
    const matchesTab = activeTab === 'all' || p.category === activeTab;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.subCategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.fabric.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesType = true;
    if (filterType === 'trending') matchesType = p.isTrending;
    if (filterType === 'bestseller') matchesType = p.isBestSeller;
    if (filterType === 'new') matchesType = p.isNewArrival;
    if (filterType === 'offers') matchesType = p.discount >= 45;

    return matchesTab && matchesSearch && matchesType;
  });

  if (!hasEntered) {
    return (
      <LuxuryWelcomeGate 
        lang={lang} 
        setLang={setLang} 
        onEnter={() => setHasEntered(true)} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-red-600 selection:text-white relative overflow-x-hidden">
      
      {/* GLOWING ATMOSPHERIC BACKGROUNDS */}
      <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-red-600/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute top-1/3 right-10 w-80 h-80 rounded-full bg-red-950/20 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-10 left-10 w-96 h-96 rounded-full bg-neutral-900/40 blur-[150px] pointer-events-none"></div>

      {/* FIXED HEADER */}
      <header className="sticky top-0 z-40 bg-[#050505]/80 backdrop-blur-md border-b border-white/5 transition-all">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          
          {/* Logo & Brand Name */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => { setActiveTab('all'); setFilterType('all'); }}>
            <span className="text-2xl font-black text-red-600 tracking-tighter">N</span>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-[0.3em] uppercase">{t.brandName}</span>
              <span className="text-[8px] tracking-[0.4em] text-gray-500 font-light uppercase">Haute Couture</span>
            </div>
          </div>

          {/* Desktop Categories */}
          <nav className="hidden lg:flex items-center space-x-8">
            {(['all', 'men', 'women', 'kids', 'festival'] as const).map(cat => (
              <button
                key={cat}
                onClick={() => { setActiveTab(cat); setFilterType('all'); }}
                className={`text-xs uppercase tracking-widest font-semibold transition-all border-b-2 py-1 ${
                  activeTab === cat ? 'border-red-600 text-white' : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                {cat === 'all' ? 'All' : t[cat as keyof typeof t] || cat}
              </button>
            ))}
          </nav>

          {/* Search, Cart, Wishlist, Language Switcher, Admin Button */}
          <div className="flex items-center space-x-4 md:space-x-6">
            
            {/* Language Toggle */}
            <button 
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="text-[10px] tracking-widest border border-white/20 rounded px-2.5 py-1 hover:bg-white/10 transition-all font-mono font-bold"
            >
              {lang === 'en' ? 'HINDI' : 'ENGLISH'}
            </button>

            {/* Admin Console Toggle */}
            <button
              onClick={() => setIsAdminOpen(!isAdminOpen)}
              className="flex items-center space-x-1.5 px-3 py-1.5 border border-red-600/30 rounded-full bg-red-600/10 hover:bg-red-600/20 hover:border-red-600 transition-all text-white font-semibold text-[10px] tracking-widest uppercase cursor-pointer"
              title={t.adminDashboard}
            >
              <UserCheck className="w-3.5 h-3.5 text-red-500" />
              <span className="hidden sm:inline">{lang === 'en' ? 'Atelier Panel' : 'एडमिन पैनल'}</span>
            </button>

            {/* Wishlist Button */}
            <button 
              onClick={() => setIsWishlistOpen(true)}
              className="relative p-2 text-gray-300 hover:text-white transition-all cursor-pointer"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Shopping Bag Button */}
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-gray-300 hover:text-white transition-all cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {cart.reduce((a, b) => a + b.quantity, 0)}
                </span>
              )}
            </button>

          </div>
        </div>
      </header>

      {/* REVOLUTIONARY IMMERSIVE APP LAYOUT CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 space-y-12">

        {/* HERO BANNER SECTION */}
        <div className="relative rounded-3xl overflow-hidden glass border border-white/10 h-[65vh] flex flex-col justify-end p-6 md:p-12 lg:p-16">
          <div 
            className="absolute inset-0 bg-cover bg-center" 
            style={{ 
              backgroundImage: `linear-gradient(to top, rgba(5,5,5,1) 0%, rgba(5,5,5,0.7) 30%, rgba(0,0,0,0.1) 100%), url('https://images.unsplash.com/photo-1469334031218-e382a71b716b?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80')` 
            }}
          ></div>

          {/* Glowing Red laser effect */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-red-600 to-transparent animate-pulse"></div>

          <div className="relative max-w-2xl z-10 space-y-4">
            <span className="text-[10px] font-bold text-red-600 tracking-[0.5em] uppercase block">
              ESTABLISHED 2026 • ROYAL COLLECTIONS
            </span>
            <h1 className="text-4xl md:text-6xl font-serif font-black tracking-tight leading-none uppercase">
              {t.tagline}
            </h1>
            <p className="text-sm text-gray-300 max-w-lg leading-relaxed font-light">
              Experience the convergence of heritage Banarasi craft and modern sharp streetwear. Every piece handcrafted with absolute precision in premium fabrics.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <button 
                onClick={() => {
                  const el = document.getElementById('products-showcase');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest px-8 py-4 transition-all hover:shadow-[0_0_25px_rgba(239,68,68,0.4)] flex items-center space-x-2"
              >
                <span>{t.shopNow}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a 
                href="https://wa.me/919876543210?text=Hello%20Nirala%20Stylist,%20I%20would%20love%20to%20explore%20your%20luxury%20collections."
                target="_blank"
                rel="noopener noreferrer"
                className="bg-transparent border border-white/20 hover:border-red-600/50 hover:bg-white/5 text-white font-bold text-xs uppercase tracking-widest px-8 py-4 transition-all flex items-center space-x-2"
              >
                <span>{t.whatsappChat}</span>
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              </a>
            </div>
          </div>
        </div>

        {/* SEARCH BAR & VOICE SEARCH TRIGGER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-8 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
            <input 
              type="text" 
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-12 py-4 text-sm focus:outline-none focus:border-red-600/60 focus:ring-1 focus:ring-red-600/40 transition-all text-white placeholder-gray-500"
            />
            <button 
              onClick={startSpeechRecognition}
              className={`absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-full transition-all ${
                isListening ? 'bg-red-600 text-white animate-pulse' : 'text-gray-400 hover:text-white'
              }`}
              title={t.voiceSearch}
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-4 flex gap-2">
            <button 
              onClick={() => setIsChatOpen(true)}
              className="flex-1 bg-gradient-to-r from-red-950/40 to-black hover:from-red-900/60 border border-red-600/30 hover:border-red-600/60 p-4 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center space-x-2 text-red-500"
            >
              <Sparkles className="w-4 h-4 animate-spin" />
              <span>{t.aiAssistant}</span>
            </button>

            <button 
              onClick={() => setIsTrackingOpen(true)}
              className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 p-4 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all text-gray-300"
            >
              {t.orderTrack}
            </button>
          </div>
        </div>

        {/* CURATED CATERGORIES ROW & FILTERS */}
        <div id="products-showcase" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
            
            {/* Quick Filter tabs */}
            <div className="flex flex-wrap gap-2">
              {(['all', 'trending', 'bestseller', 'new', 'offers'] as const).map(type => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest border transition-all ${
                    filterType === type 
                      ? 'bg-red-600 border-red-600 text-white' 
                      : 'bg-white/5 border-white/5 hover:bg-white/10 text-gray-400 hover:text-white'
                  }`}
                >
                  {type === 'all' ? 'All Products' : 
                   type === 'trending' ? t.trending :
                   type === 'bestseller' ? t.bestSellers :
                   type === 'new' ? t.newArrivals : t.todaysOffers}
                </button>
              ))}
            </div>

            <span className="text-xs text-gray-400 font-mono">
              Showing {filteredProducts.length} Premium Pieces
            </span>
          </div>

          {/* MAIN PRODUCTS GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map(prod => (
              <div 
                key={prod.id} 
                className="group relative rounded-3xl overflow-hidden glass border border-white/5 flex flex-col justify-between hover:border-red-600/40 transition-all duration-300 hover:-translate-y-1"
              >
                {/* Images Container */}
                <div className="relative aspect-[3/4] bg-neutral-900 overflow-hidden cursor-pointer" onClick={() => setSelectedProduct(prod)}>
                  <img 
                    src={prod.images[0]} 
                    alt={prod.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700"
                  />
                  
                  {/* Category badge */}
                  <span className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-[9px] tracking-widest text-red-500 uppercase font-bold px-2.5 py-1 rounded-full border border-red-600/20">
                    {t[prod.category as keyof typeof t] || prod.category}
                  </span>

                  {/* Discount tag */}
                  {prod.discount > 0 && (
                    <span className="absolute top-4 right-4 bg-red-600 text-[10px] font-mono tracking-wider text-white font-bold px-2.5 py-1 rounded-full shadow-[0_0_15px_rgba(239,68,68,0.5)]">
                      -{prod.discount}% OFF
                    </span>
                  )}

                  {/* Quick Action Overlays */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-end justify-center pb-6">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setSelectedProduct(prod); }}
                      className="bg-white text-black font-bold uppercase tracking-widest text-[9px] px-5 py-3 rounded-none hover:bg-red-600 hover:text-white transition-all shadow-xl"
                    >
                      Quick Experience
                    </button>
                  </div>
                </div>

                {/* Info block */}
                <div className="p-5 space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-gray-500 uppercase tracking-widest">{prod.subCategory}</span>
                      <h3 className="font-semibold text-sm group-hover:text-red-500 transition-colors line-clamp-1">{prod.name}</h3>
                    </div>
                    <button 
                      onClick={() => toggleWishlist(prod)}
                      className={`p-1.5 rounded-full transition-all ${
                        wishlist.some(p => p.id === prod.id) ? 'text-red-600 bg-red-600/10' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <Heart className="w-4 h-4" fill={wishlist.some(p => p.id === prod.id) ? "currentColor" : "none"} />
                    </button>
                  </div>

                  <div className="flex items-center space-x-2 pt-1">
                    <span className="text-base font-bold text-white font-mono">₹{prod.price}</span>
                    <span className="text-xs text-gray-500 line-through font-mono">₹{prod.originalPrice}</span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-gray-400 pt-2 border-t border-white/5">
                    <div className="flex items-center space-x-1">
                      <span className="text-yellow-500">★</span>
                      <span className="font-bold text-white">{prod.rating}</span>
                      <span>({prod.reviews.length})</span>
                    </div>
                    <span className={prod.stock > 0 ? 'text-green-500' : 'text-red-500'}>
                      {prod.stock > 0 ? `${prod.stock} left` : t.outOfStock}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* BRANDS STATS & OFFERS */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {offers.map(off => (
            <div 
              key={off.id} 
              className="relative p-6 rounded-3xl overflow-hidden bg-gradient-to-br from-neutral-900 to-black border border-white/5 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <span className="text-[9px] text-red-500 font-bold uppercase tracking-[0.4em]">{t.todaysOffers}</span>
                <h3 className="text-lg font-bold">{off.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{off.description}</p>
              </div>

              <div className="flex items-center justify-between pt-6 mt-4 border-t border-white/5">
                <div className="font-mono text-xs">
                  Code: <span className="bg-red-600/15 text-red-500 border border-red-600/30 px-2 py-0.5 rounded font-bold uppercase">{off.code}</span>
                </div>
                <span className="text-2xl font-black text-red-600 font-mono">-{off.discountPercent}%</span>
              </div>
            </div>
          ))}
        </section>

        {/* LOOKBOOKS & YOUTUBE SHOWCASE */}
        <section className="space-y-6">
          <div className="border-b border-white/5 pb-4">
            <h2 className="text-xs font-black uppercase tracking-[0.4em] text-red-500">{t.youtubeTitle}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-3xl overflow-hidden glass border border-white/5 aspect-video relative flex items-center justify-center group cursor-pointer">
              <iframe 
                className="w-full h-full" 
                src="https://www.youtube.com/embed/gU96qg-10tA" 
                title="Nirala Men Couture Summer 2026 Lookbook" 
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
              ></iframe>
            </div>

            <div className="rounded-3xl overflow-hidden glass border border-white/5 aspect-video relative flex items-center justify-center group cursor-pointer">
              <iframe 
                className="w-full h-full" 
                src="https://www.youtube.com/embed/z1H03wBf588" 
                title="Nirala Festival Collection Silk Lookbook" 
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </section>

        {/* CUSTOMER REVIEWS SLIDER */}
        <section className="space-y-6">
          <div className="border-b border-white/5 pb-4 text-center">
            <h2 className="text-xs font-black uppercase tracking-[0.4em] text-red-500">{t.customerReviews}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {products.flatMap(p => p.reviews).slice(0, 3).map((rev, i) => (
              <div key={rev.id || i} className="p-6 rounded-3xl bg-white/5 border border-white/5 space-y-4">
                <div className="flex items-center space-x-3">
                  <img 
                    src={rev.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"} 
                    alt={rev.name} 
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="text-xs font-bold">{rev.name}</h4>
                    <span className="text-[10px] text-gray-500 font-mono">{rev.date}</span>
                  </div>
                </div>
                <div className="text-yellow-500 text-xs">{"★".repeat(Math.round(rev.rating))}</div>
                <p className="text-xs text-gray-300 leading-relaxed font-light italic">"{rev.comment}"</p>
              </div>
            ))}
          </div>
        </section>

        {/* INSTAGRAM GRID FEED */}
        <section className="space-y-6">
          <div className="border-b border-white/5 pb-4">
            <h2 className="text-xs font-black uppercase tracking-[0.4em] text-red-500">{t.instagramTitle}</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[
              "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=400&q=80",
              "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=400&q=80",
              "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=400&q=80",
              "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=400&q=80",
              "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=400&q=80",
              "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=400&q=80"
            ].map((url, i) => (
              <div key={i} className="group relative rounded-2xl overflow-hidden aspect-square border border-white/5 cursor-pointer">
                <img src={url} alt="Instagram feed" className="w-full h-full object-cover group-hover:scale-110 transition-all duration-500" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-red-500 font-mono">@NIRALALUXE</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ATELIER MAP & QR CODES */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6">
          <div className="lg:col-span-8 rounded-3xl overflow-hidden border border-white/5 h-[350px]">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3502.131103730701!2d77.3752528!3d28.6258957!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ceff23e4dbecb%3A0xf62a392e622b7a9!2sNoida%20Sector%2062!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin" 
              className="w-full h-full border-0" 
              allowFullScreen 
              loading="lazy"
            ></iframe>
          </div>

          <div className="lg:col-span-4 rounded-3xl bg-neutral-900 border border-white/5 p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-[9px] text-red-500 font-bold uppercase tracking-[0.3em] block">{t.storeQr}</span>
              <h3 className="text-base font-bold">Patron Digital Wardrobe</h3>
              <p className="text-xs text-gray-400">Scan this code on your mobile device to open the complete NIRALA store instantly anywhere globally.</p>
            </div>

            <div className="flex justify-center py-4 bg-white/5 rounded-2xl">
              <QRCode value={window.location.href} size={130} />
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="bg-black border-t border-white/5 py-12 mt-16 text-gray-400">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="space-y-4">
            <h4 className="text-white font-bold tracking-widest uppercase text-sm">NIRALA</h4>
            <p className="text-xs leading-relaxed font-light">An elegant synthesis of cognitive styling systems and global modern apparel.</p>
            <div className="flex space-x-3 text-xs">
              <a href="#" className="hover:text-red-500 font-bold font-mono">IG</a>
              <a href="#" className="hover:text-red-500 font-bold font-mono">YT</a>
              <a href="#" className="hover:text-red-500 font-bold font-mono">WA</a>
              <a href="#" className="hover:text-red-500 font-bold font-mono">FB</a>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-white font-bold tracking-widest uppercase text-sm">COLLECTIONS</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#" onClick={() => setActiveTab('men')} className="hover:text-white transition-colors">{t.men}</a></li>
              <li><a href="#" onClick={() => setActiveTab('women')} className="hover:text-white transition-colors">{t.women}</a></li>
              <li><a href="#" onClick={() => setActiveTab('kids')} className="hover:text-white transition-colors">{t.kids}</a></li>
              <li><a href="#" onClick={() => setActiveTab('festival')} className="hover:text-white transition-colors">{t.festival}</a></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-white font-bold tracking-widest uppercase text-sm">SUPPORT</h4>
            <ul className="space-y-2 text-xs font-mono">
              <li><span className="hover:text-white cursor-pointer" onClick={() => setIsTrackingOpen(true)}>TRACK ORDER</span></li>
              <li><span className="hover:text-white cursor-pointer" onClick={() => setIsTrackingOpen(true)}>EXCHANGE / RETURNS</span></li>
              <li><a href="https://wa.me/919876543210" target="_blank" className="hover:text-white">CHAT ON WHATSAPP</a></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-white font-bold tracking-widest uppercase text-sm">{t.contactInfo}</h4>
            <p className="text-xs leading-relaxed font-light flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-red-600 shrink-0" />
              <span>Flagship Atelier: Sector 62, Noida, NCR, India</span>
            </p>
            <p className="text-xs leading-relaxed font-light flex items-center space-x-2">
              <Phone className="w-4 h-4 text-red-600 shrink-0" />
              <span>+91 98765 43210</span>
            </p>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-8 mt-12 pt-6 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-mono">
          <span>&copy; {new Date().getFullYear()} NIRALA CLOTH BRAND. All Rights Reserved.</span>
          <span className="text-[10px] text-gray-600 uppercase">Designed for conversion • High-performance full stack system</span>
        </div>
      </footer>


      {/* AI ASSISTANT CHAT DRAWER */}
      {isChatOpen && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-[450px] bg-black/95 border-l border-white/10 z-50 flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
          <div className="p-6 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-red-950/20 to-black">
            <div className="flex items-center space-x-2.5">
              <Sparkles className="w-5 h-5 text-red-500 animate-pulse" />
              <div>
                <h3 className="font-bold text-sm tracking-wider uppercase">{t.aiAssistant}</h3>
                <span className="text-[9px] text-green-500 uppercase tracking-widest">Active Concierge</span>
              </div>
            </div>
            <button onClick={() => setIsChatOpen(false)} className="p-1 hover:bg-white/10 rounded-full transition-all">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 font-light text-xs">
            {chatMessages.map(msg => (
              <div 
                key={msg.id} 
                className={`flex flex-col space-y-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div 
                  className={`p-4 rounded-2xl max-w-[85%] leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-red-600 text-white rounded-tr-none' 
                      : 'bg-white/5 border border-white/10 rounded-tl-none'
                  }`}
                >
                  <p>{msg.content}</p>

                  {/* Inline recommended product rendering */}
                  {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                    <div className="mt-4 grid grid-cols-1 gap-2 border-t border-white/10 pt-4">
                      {msg.recommendedProducts.map(prod => (
                        <div 
                          key={prod.id} 
                          onClick={() => { setSelectedProduct(prod); setIsChatOpen(false); }}
                          className="flex items-center space-x-3 p-2 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer border border-transparent hover:border-red-600/30 transition-all"
                        >
                          <img src={prod.images[0]} alt={prod.name} className="w-12 h-16 object-cover rounded" />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-xs text-white truncate">{prod.name}</h4>
                            <span className="text-[10px] text-gray-400 font-mono">₹{prod.price}</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <span className="text-[9px] text-gray-500 font-mono px-1">{msg.timestamp}</span>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center space-x-2 text-gray-500 text-xs italic px-2">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>Nirala Stylist is curating matching outfits...</span>
              </div>
            )}
          </div>

          {/* Quick AI Chips */}
          <div className="px-6 py-2 border-t border-white/5 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-none text-[10px]">
            {[
              "I need a black shirt under ₹1500.",
              "Show royal festival lehengas.",
              "Do you have organic kids wear?",
              "Recommend trending winter wear."
            ].map((chip, idx) => (
              <button
                key={idx}
                onClick={() => { setChatInput(chip); handleSendChatMessage(chip); }}
                className="bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-full transition-all text-gray-300 shrink-0"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input field */}
          <div className="p-4 border-t border-white/10 bg-black">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Ask Stylist..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-4 pr-12 text-xs text-white focus:outline-none focus:border-red-600 transition-all"
              />
              <button 
                onClick={() => handleSendChatMessage()}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-red-500 hover:text-white transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}


      {/* INTERACTIVE PRODUCT DETAIL MODAL */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#050505] border border-white/10 rounded-3xl w-full max-w-5xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
              <span className="text-[10px] font-bold uppercase tracking-widest text-red-500">Atelier Wardrobe</span>
              <button onClick={() => { setSelectedProduct(null); setIsVideoPlaying(false); }} className="p-1 hover:bg-white/10 rounded-full transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Image & Media Showcase Grid (5 columns) */}
              <div className="lg:col-span-6 space-y-4">
                
                {/* Main Screen */}
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/5 bg-neutral-900 flex items-center justify-center">
                  
                  {/* Dynamic Video or 360 viewer */}
                  {isVideoPlaying ? (
                    <video 
                      src={selectedProduct.videoUrl} 
                      className="w-full h-full object-cover" 
                      controls 
                      autoPlay 
                      loop
                    ></video>
                  ) : (
                    <img 
                      src={selectedProduct.threeSixtyImages[threeSixtyIndex] || selectedProduct.images[0]} 
                      alt={selectedProduct.name} 
                      className="w-full h-full object-cover"
                    />
                  )}

                  {/* 360 Spin Info Overlay */}
                  {isSpinning && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <div className="text-center space-y-2">
                        <RotateCcw className="w-8 h-8 mx-auto text-red-600 animate-spin" />
                        <span className="text-[10px] font-bold tracking-widest uppercase text-white">SPINNING ATELIER 360°</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Media Controls Selection Row */}
                <div className="grid grid-cols-4 gap-2">
                  <button 
                    onClick={() => { setIsVideoPlaying(false); setIsSpinning(false); setThreeSixtyIndex(0); }}
                    className={`p-2 rounded-xl text-[10px] font-bold uppercase tracking-wider border text-center transition-all ${
                      !isVideoPlaying && !isSpinning ? 'border-red-600 bg-red-600/10' : 'border-white/10 text-gray-400'
                    }`}
                  >
                    Gallery Look
                  </button>

                  <button 
                    onClick={() => { setIsVideoPlaying(true); setIsSpinning(false); }}
                    className={`p-2 rounded-xl text-[10px] font-bold uppercase tracking-wider border text-center transition-all flex items-center justify-center space-x-1 ${
                      isVideoPlaying ? 'border-red-600 bg-red-600/10' : 'border-white/10 text-gray-400'
                    }`}
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Watch video</span>
                  </button>

                  <button 
                    onClick={() => { setIsVideoPlaying(false); setIsSpinning(!isSpinning); }}
                    className={`p-2 rounded-xl text-[10px] font-bold uppercase tracking-wider border text-center transition-all flex items-center justify-center space-x-1 ${
                      isSpinning ? 'border-red-600 bg-red-600/10' : 'border-white/10 text-gray-400'
                    }`}
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>360° View</span>
                  </button>

                  {/* QR code dialog generator preview inside the media selection */}
                  <div className="flex justify-center border border-white/10 rounded-xl bg-white/5 items-center p-1 cursor-pointer hover:bg-white/10 relative group">
                    <span className="text-[8px] font-bold uppercase tracking-widest">PROD QR</span>
                    <div className="absolute bottom-12 hidden group-hover:block bg-black border border-white/25 p-2 rounded shadow-2xl z-20">
                      <QRCode value={`${window.location.origin}/product/${selectedProduct.id}`} size={90} />
                    </div>
                  </div>
                </div>

                {/* Thumbnail Swapper */}
                {!isVideoPlaying && !isSpinning && (
                  <div className="flex gap-2 justify-center">
                    {selectedProduct.images.map((img, i) => (
                      <img 
                        key={i} 
                        src={img} 
                        alt="Thumbnail" 
                        onClick={() => setThreeSixtyIndex(i)}
                        className={`w-14 h-18 object-cover rounded-lg cursor-pointer border-2 transition-all ${
                          threeSixtyIndex === i ? 'border-red-600 scale-105' : 'border-transparent'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Product Info Block (7 columns) */}
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <span className="text-xs font-semibold uppercase text-red-500 tracking-wider">{selectedProduct.subCategory}</span>
                  <h2 className="text-2xl font-bold pt-1">{selectedProduct.name}</h2>
                  <p className="text-xs text-gray-400 font-light italic mt-1">"{selectedProduct.tagline}"</p>
                </div>

                {/* Rating */}
                <div className="flex items-center space-x-2 border-y border-white/5 py-3">
                  <div className="text-yellow-500 text-sm">★ {selectedProduct.rating}</div>
                  <span className="text-xs text-gray-500">•</span>
                  <span className="text-xs text-gray-300">{selectedProduct.reviews.length} Client Reviews</span>
                </div>

                {/* Price block */}
                <div className="space-y-1">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl font-bold font-mono text-white">₹{selectedProduct.price}</span>
                    <span className="text-sm text-gray-500 line-through font-mono">₹{selectedProduct.originalPrice}</span>
                    <span className="bg-red-600/20 text-red-500 font-bold font-mono text-xs px-2.5 py-0.5 rounded border border-red-600/30">
                      -{selectedProduct.discount}% OFF
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest">Inclusive of all local luxury taxes</p>
                </div>

                {/* Color Selector */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">{t.colors}</span>
                  <div className="flex space-x-3">
                    {selectedProduct.colors.map(col => (
                      <button
                        key={col.name}
                        onClick={() => setSelectedColor(col)}
                        className={`relative w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center ${
                          selectedColor?.name === col.name ? 'border-red-600 scale-110' : 'border-white/15'
                        }`}
                        style={{ backgroundColor: col.hex }}
                        title={col.name}
                      >
                        {selectedColor?.name === col.name && (
                          <Check className="w-4 h-4 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size Selector */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-gray-400 uppercase tracking-widest">{t.sizes}</span>
                    <a href="https://wa.me/919876543210?text=I%20need%20help%20with%20sizing%20for%20the%20Nirala%20clothing%20line" target="_blank" className="text-red-500 hover:underline">Sizing Guide</a>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedProduct.sizes.map(sz => (
                      <button
                        key={sz}
                        onClick={() => setSelectedSize(sz)}
                        className={`px-4 py-2 text-xs font-mono font-bold uppercase transition-all border ${
                          selectedSize === sz 
                            ? 'bg-red-600 border-red-600 text-white' 
                            : 'bg-transparent border-white/10 text-gray-400 hover:text-white hover:border-white/30'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Description and details cards */}
                <div className="space-y-3 pt-4 border-t border-white/5">
                  <p className="text-xs text-gray-300 leading-relaxed font-light">{selectedProduct.description}</p>
                  
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
                      <span className="font-bold uppercase tracking-wider text-red-500 text-[9px]">{t.fabric}</span>
                      <p className="text-gray-300 leading-relaxed font-light text-[11px]">{selectedProduct.fabric}</p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
                      <span className="font-bold uppercase tracking-wider text-red-500 text-[9px]">{t.washing}</span>
                      <p className="text-gray-300 leading-relaxed font-light text-[11px]">{selectedProduct.washing}</p>
                    </div>
                  </div>
                </div>

                {/* Product Action Call buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-white/5">
                  <button 
                    onClick={() => {
                      if (!selectedColor) {
                        alert("Please select a color option first.");
                        return;
                      }
                      handleAddToCart(selectedProduct, selectedSize, selectedColor);
                      setIsCartOpen(true);
                    }}
                    className="flex-1 bg-white hover:bg-neutral-200 text-black font-bold uppercase tracking-widest text-xs py-4 transition-all"
                  >
                    {t.addToCart}
                  </button>

                  <button 
                    onClick={() => {
                      if (!selectedColor) {
                        alert("Please select a color option first.");
                        return;
                      }
                      handleAddToCart(selectedProduct, selectedSize, selectedColor);
                      setIsCheckoutOpen(true);
                    }}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold uppercase tracking-widest text-xs py-4 transition-all hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]"
                  >
                    {t.buyNow}
                  </button>

                  <a 
                    href={`https://wa.me/919876543210?text=I%20would%20love%20to%20order%20the%20${encodeURIComponent(selectedProduct.name)}%20via%20WhatsApp.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 border border-green-600/40 hover:bg-green-600/10 text-green-500 rounded-xl transition-all flex items-center justify-center"
                    title={t.whatsappOrder}
                  >
                    <MessageSquare className="w-5 h-5" />
                  </a>

                  <button 
                    onClick={() => {
                      setShareProduct(selectedProduct);
                      setIsShareOpen(true);
                    }}
                    className="p-3 border border-red-600/40 hover:bg-red-600/10 text-red-500 rounded-xl transition-all flex items-center justify-center cursor-pointer"
                    title={lang === 'en' ? "Share Outfit" : "शेयर करें"}
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Submitting reviews */}
                <div className="space-y-4 pt-6 border-t border-white/5">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-red-500">{t.addReview}</h4>
                  
                  <form onSubmit={handleSubmitReview} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <input 
                        type="text" 
                        placeholder="Patron Name" 
                        value={newReviewName}
                        onChange={(e) => setNewReviewName(e.target.value)}
                        className="bg-white/5 border border-white/10 p-3 rounded-xl text-xs focus:outline-none focus:border-red-600"
                        required
                      />
                      <select 
                        value={newReviewRating}
                        onChange={(e) => setNewReviewRating(Number(e.target.value))}
                        className="bg-white/5 border border-white/10 p-3 rounded-xl text-xs text-gray-300 focus:outline-none focus:border-red-600"
                      >
                        <option value="5" className="bg-[#050505]">5 Stars ★ (Exceptional)</option>
                        <option value="4" className="bg-[#050505]">4 Stars ★ (Very Good)</option>
                        <option value="3" className="bg-[#050505]">3 Stars ★ (Satisfactory)</option>
                      </select>
                    </div>

                    <textarea 
                      placeholder="Share your luxury product experience..."
                      value={newReviewComment}
                      onChange={(e) => setNewReviewComment(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-xs h-20 focus:outline-none focus:border-red-600"
                      required
                    ></textarea>

                    <button 
                      type="submit" 
                      className="bg-red-600/20 text-red-500 hover:bg-red-600 hover:text-white border border-red-600/30 text-[10px] font-bold uppercase tracking-widest px-6 py-3 transition-all"
                    >
                      {t.submitReview}
                    </button>
                  </form>
                </div>

                {/* Similar Products */}
                <div className="space-y-4 pt-6 border-t border-white/5">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-red-500">{t.similarProducts}</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {products
                      .filter(p => p.category === selectedProduct.category && p.id !== selectedProduct.id)
                      .slice(0, 2)
                      .map(prod => (
                        <div 
                          key={prod.id} 
                          onClick={() => { setSelectedProduct(prod); setThreeSixtyIndex(0); }}
                          className="flex items-center space-x-3 bg-white/5 border border-white/5 p-2 rounded-xl cursor-pointer hover:border-red-600/30 transition-all"
                        >
                          <img src={prod.images[0]} alt={prod.name} className="w-10 h-14 object-cover rounded" />
                          <div className="flex-1 min-w-0">
                            <h5 className="font-semibold text-xs text-white truncate">{prod.name}</h5>
                            <span className="text-[10px] text-gray-400 font-mono">₹{prod.price}</span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      )}


      {/* SHOPPING BAG DRAWER */}
      {isCartOpen && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-[450px] bg-black/95 border-l border-white/10 z-50 flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="w-5 h-5 text-red-500" />
              <h3 className="font-bold text-sm tracking-wider uppercase">{t.cart}</h3>
            </div>
            <button onClick={() => setIsCartOpen(false)} className="p-1 hover:bg-white/10 rounded-full transition-all">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4 font-light text-xs">
            {cart.length === 0 ? (
              <div className="text-center py-24 space-y-3">
                <ShoppingBag className="w-10 h-10 mx-auto opacity-30 text-gray-400" />
                <p className="text-gray-400">Your shopping bag is empty.</p>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="bg-red-600 text-white font-bold px-6 py-2.5 uppercase tracking-widest text-[10px]"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              cart.map((item, i) => (
                <div key={i} className="flex items-start space-x-4 p-3 bg-white/5 rounded-2xl border border-white/5">
                  <img src={item.product.images[0]} alt={item.product.name} className="w-16 h-20 object-cover rounded-xl" />
                  <div className="flex-1 min-w-0 space-y-1">
                    <h4 className="font-semibold text-xs text-white truncate">{item.product.name}</h4>
                    <p className="text-[10px] text-gray-400">
                      Size: <span className="text-white font-bold">{item.selectedSize}</span> | Palette: <span className="text-white font-bold">{item.selectedColor.name}</span>
                    </p>
                    <div className="flex items-center space-x-2 font-mono text-xs pt-1">
                      <span className="text-white">₹{item.product.price}</span>
                      <span className="text-gray-500 font-normal">x {item.quantity}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setCart(cart.filter((_, idx) => idx !== i))}
                    className="p-1.5 hover:bg-red-600/15 rounded-full text-gray-500 hover:text-red-500 transition-all shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="p-6 border-t border-white/10 bg-black/80 space-y-4">
              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-gray-400">Subtotal</span>
                  <span>₹{cart.reduce((a, b) => a + (b.product.price * b.quantity), 0)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-white">
                  <span>Total Due</span>
                  <span>₹{cart.reduce((a, b) => a + (b.product.price * b.quantity), 0)}</span>
                </div>
              </div>

              <button 
                onClick={() => { setIsCartOpen(false); setIsCheckoutOpen(true); }}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold uppercase tracking-widest py-4 transition-all text-xs"
              >
                {t.checkout}
              </button>
            </div>
          )}
        </div>
      )}


      {/* WISHLIST DRAWER */}
      {isWishlistOpen && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-[450px] bg-black/95 border-l border-white/10 z-50 flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Heart className="w-5 h-5 text-red-500" />
              <h3 className="font-bold text-sm tracking-wider uppercase">{t.wishlist}</h3>
            </div>
            <button onClick={() => setIsWishlistOpen(false)} className="p-1 hover:bg-white/10 rounded-full transition-all">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4 font-light text-xs">
            {wishlist.length === 0 ? (
              <div className="text-center py-24 space-y-3">
                <Heart className="w-10 h-10 mx-auto opacity-30 text-gray-400" />
                <p className="text-gray-400">Your wishlist is empty.</p>
              </div>
            ) : (
              wishlist.map((prod, i) => (
                <div key={i} className="flex items-start space-x-4 p-3 bg-white/5 rounded-2xl border border-white/5">
                  <img src={prod.images[0]} alt={prod.name} className="w-16 h-20 object-cover rounded-xl" />
                  <div className="flex-1 min-w-0 space-y-1">
                    <h4 className="font-semibold text-xs text-white truncate">{prod.name}</h4>
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest">{prod.subCategory}</p>
                    <div className="font-mono text-xs pt-1 text-white">₹{prod.price}</div>
                  </div>
                  <div className="flex flex-col space-y-2">
                    <button 
                      onClick={() => { setSelectedProduct(prod); setIsWishlistOpen(false); }}
                      className="text-[10px] font-bold uppercase tracking-widest bg-red-600 text-white px-3 py-1.5 transition-all"
                    >
                      View
                    </button>
                    <button 
                      onClick={() => setWishlist(wishlist.filter(p => p.id !== prod.id))}
                      className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white transition-all text-center"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}


      {/* ORDER TRACKING MODAL */}
      {isTrackingOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#050505] border border-white/10 p-6 md:p-8 rounded-3xl w-full max-w-lg shadow-2xl space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm tracking-wider uppercase">{t.orderTrack}</h3>
              <button onClick={() => { setIsTrackingOpen(false); setTrackedOrder(null); }} className="p-1 hover:bg-white/10 rounded-full transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Enter Order Reference Number (e.g., OD-12345678)"
                  value={trackingIdInput}
                  onChange={(e) => setTrackingIdInput(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-4 pr-12 text-xs focus:outline-none focus:border-red-600"
                />
                <button 
                  onClick={handleTrackOrder}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-red-600 text-white font-bold text-[10px] px-4 py-2 uppercase tracking-wider"
                >
                  Track
                </button>
              </div>

              {trackedOrder && (
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4 text-xs font-light">
                  <div className="flex justify-between text-[11px] font-mono border-b border-white/5 pb-2">
                    <span>ID: {trackedOrder.id}</span>
                    <span>Status: <span className="text-red-500 font-bold uppercase">{trackedOrder.orderStatus}</span></span>
                  </div>

                  {/* Visual Timeline of tracking */}
                  <div className="space-y-3 font-mono text-[10px] relative pl-4 border-l border-white/10">
                    <div className={`flex items-center space-x-2 ${['Placed','Processing','Shipped','Delivered'].includes(trackedOrder.orderStatus) ? 'text-red-500 font-bold' : 'text-gray-500'}`}>
                      <div className="w-2 h-2 rounded-full bg-current absolute -left-1"></div>
                      <span>Order Placed Successfully</span>
                    </div>
                    <div className={`flex items-center space-x-2 ${['Processing','Shipped','Delivered'].includes(trackedOrder.orderStatus) ? 'text-red-500 font-bold' : 'text-gray-500'}`}>
                      <div className="w-2 h-2 rounded-full bg-current absolute -left-1"></div>
                      <span>Being Crafted in Atelier (Processing)</span>
                    </div>
                    <div className={`flex items-center space-x-2 ${['Shipped','Delivered'].includes(trackedOrder.orderStatus) ? 'text-red-500 font-bold' : 'text-gray-500'}`}>
                      <div className="w-2 h-2 rounded-full bg-current absolute -left-1"></div>
                      <span>Transit Dispatch (Shipped)</span>
                    </div>
                    <div className={`flex items-center space-x-2 ${trackedOrder.orderStatus === 'Delivered' ? 'text-red-500 font-bold' : 'text-gray-500'}`}>
                      <div className="w-2 h-2 rounded-full bg-current absolute -left-1"></div>
                      <span>Delivered at Destination</span>
                    </div>
                  </div>

                  {/* Download Invoice Option */}
                  <div className="flex flex-col gap-2 pt-2 border-t border-white/5">
                    <button 
                      onClick={() => {
                        const win = window.open("", "_blank");
                        if (win) {
                          win.document.write(`
                            <html>
                            <head>
                              <title>NIRALA INVOICE - ${trackedOrder.id}</title>
                              <style>
                                body { font-family: monospace; padding: 40px; background-color: #fff; color: #000; }
                                .head { border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 20px; }
                                .tbl { width: 100%; border-collapse: collapse; }
                                .tbl th, .tbl td { border: 1px solid #ccc; padding: 10px; text-align: left; }
                              </style>
                            </head>
                            <body>
                              <div class="head">
                                <h1>NIRALA CLOTH BRAND</h1>
                                <p>Luxury Fashion Atelier Global</p>
                                <p>Order Reference ID: ${trackedOrder.id}</p>
                                <p>Date Placed: ${trackedOrder.createdAt}</p>
                              </div>
                              <h3>Billing Details</h3>
                              <p>Name: ${trackedOrder.customerName}</p>
                              <p>Email: ${trackedOrder.email}</p>
                              <p>Phone: ${trackedOrder.phone}</p>
                              <p>Address: ${trackedOrder.address}, ${trackedOrder.city} - ${trackedOrder.postalCode}</p>
                              <p>Payment: ${trackedOrder.paymentMethod} (${trackedOrder.paymentStatus})</p>
                              
                              <h3>Ordered Outfits</h3>
                              <table class="tbl">
                                <thead>
                                  <tr><th>Product</th><th>Size/Color</th><th>Qty</th><th>Price</th></tr>
                                </thead>
                                <tbody>
                                  ${trackedOrder.items.map((it: any) => `
                                    <tr><td>${it.name}</td><td>${it.size}/${it.color}</td><td>${it.quantity}</td><td>₹${it.price}</td></tr>
                                  `).join("")}
                                </tbody>
                              </table>
                              <h2>Total Invoice Amount: ₹${trackedOrder.totalAmount}</h2>
                              <p>System authenticated and verified invoice generated on 2026.</p>
                            </body>
                            </html>
                          `);
                          win.document.close();
                        }
                      }}
                      className="w-full bg-white/5 hover:bg-white/10 border border-white/15 py-3 text-[10px] font-bold uppercase tracking-widest text-white flex items-center justify-center space-x-1"
                    >
                      <Download className="w-4 h-4" />
                      <span>{t.downloadInvoice}</span>
                    </button>

                    {/* Returns & Exchange submissions */}
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setReturnExchangeType('return')}
                        className="flex-1 border border-white/10 py-2.5 text-[9px] font-bold uppercase text-gray-300 hover:text-white"
                      >
                        {t.returnRequest}
                      </button>
                      <button 
                        onClick={() => setReturnExchangeType('exchange')}
                        className="flex-1 border border-white/10 py-2.5 text-[9px] font-bold uppercase text-gray-300 hover:text-white"
                      >
                        {t.exchangeRequest}
                      </button>
                    </div>

                    {returnExchangeType && (
                      <div className="pt-2 border-t border-white/5 space-y-2">
                        <span className="text-[10px] font-bold uppercase text-red-500">Provide reason for {returnExchangeType}:</span>
                        <textarea 
                          placeholder="e.g., Sizing issues, shade variations..."
                          value={returnReason}
                          onChange={(e) => setReturnReason(e.target.value)}
                          className="w-full bg-white/5 border border-white/15 p-2 rounded-xl text-xs"
                        ></textarea>
                        <button 
                          onClick={submitReturnExchange}
                          className="bg-red-600 text-white font-bold text-[9px] py-2 px-4 uppercase"
                        >
                          Submit Request
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}


      {/* SECURE CHECKOUT FLOW MODAL */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#050505] border border-white/10 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
              <h3 className="font-bold text-sm tracking-wider uppercase">{t.checkout}</h3>
              <button onClick={() => { setIsCheckoutOpen(false); setPlacedOrder(null); }} className="p-1 hover:bg-white/10 rounded-full transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            {placedOrder ? (
              <div className="p-8 md:p-12 text-center max-w-lg mx-auto space-y-6">
                <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto" />
                <h2 className="text-xl font-bold uppercase tracking-wider">Order Placed Successfully!</h2>
                <p className="text-xs text-gray-400 font-light leading-relaxed">
                  Greetings Patron! Your luxury order has been registered at the atelier. Here are your tracking details:
                </p>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 font-mono text-xs">
                  <div className="flex justify-between border-b border-white/5 pb-2 mb-2">
                    <span className="text-gray-400">Reference ID:</span>
                    <span className="text-white font-bold">{placedOrder.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Tracking Number:</span>
                    <span className="text-white font-bold">{placedOrder.trackingNumber}</span>
                  </div>
                </div>

                <div className="flex gap-2 justify-center">
                  <button 
                    onClick={() => { setIsCheckoutOpen(false); setPlacedOrder(null); }}
                    className="bg-red-600 text-white text-[10px] font-bold uppercase tracking-widest px-6 py-3"
                  >
                    Back to Catalog
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Form Inputs (7 columns) */}
                <form onSubmit={submitCheckoutOrder} className="lg:col-span-7 space-y-4 text-xs font-light">
                  <h4 className="font-semibold text-gray-300 uppercase tracking-widest text-xs border-b border-white/5 pb-2">Patron Delivery Details</h4>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <input 
                      type="text" 
                      placeholder="Full Name" 
                      value={checkoutName}
                      onChange={(e) => setCheckoutName(e.target.value)}
                      className="bg-white/5 border border-white/10 p-3.5 rounded-xl focus:outline-none focus:border-red-600"
                      required
                    />
                    <input 
                      type="email" 
                      placeholder="Email Address" 
                      value={checkoutEmail}
                      onChange={(e) => setCheckoutEmail(e.target.value)}
                      className="bg-white/5 border border-white/10 p-3.5 rounded-xl focus:outline-none focus:border-red-600"
                      required
                    />
                  </div>

                  <input 
                    type="tel" 
                    placeholder="Contact Number" 
                    value={checkoutPhone}
                    onChange={(e) => setCheckoutPhone(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 p-3.5 rounded-xl focus:outline-none focus:border-red-600"
                    required
                  />

                  <input 
                    type="text" 
                    placeholder="Street Address, Appt / Suite" 
                    value={checkoutAddress}
                    onChange={(e) => setCheckoutAddress(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 p-3.5 rounded-xl focus:outline-none focus:border-red-600"
                    required
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <input 
                      type="text" 
                      placeholder="City / Province" 
                      value={checkoutCity}
                      onChange={(e) => setCheckoutCity(e.target.value)}
                      className="bg-white/5 border border-white/10 p-3.5 rounded-xl focus:outline-none focus:border-red-600"
                      required
                    />
                    <input 
                      type="text" 
                      placeholder="Postal Code" 
                      value={checkoutPostalCode}
                      onChange={(e) => setCheckoutPostalCode(e.target.value)}
                      className="bg-white/5 border border-white/10 p-3.5 rounded-xl focus:outline-none focus:border-red-600"
                      required
                    />
                  </div>

                  <h4 className="font-semibold text-gray-300 uppercase tracking-widest text-xs pt-4 border-b border-white/5 pb-2">{t.paymentMethod}</h4>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {(['UPI', 'Card', 'NetBanking', 'COD'] as const).map(method => (
                      <label 
                        key={method} 
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          paymentMethod === method ? 'border-red-600 bg-red-600/10' : 'border-white/10 bg-white/5'
                        }`}
                      >
                        <span className="font-bold">{method === 'COD' ? t.cod : method === 'UPI' ? t.upi : method === 'Card' ? t.card : t.netbanking}</span>
                        <input 
                          type="radio" 
                          name="payment" 
                          value={method} 
                          checked={paymentMethod === method}
                          onChange={() => setPaymentMethod(method)}
                          className="accent-red-600"
                        />
                      </label>
                    ))}
                  </div>

                  <button 
                    type="submit" 
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-bold uppercase tracking-widest py-4 transition-all text-xs"
                  >
                    {t.placeOrder}
                  </button>
                </form>

                {/* Shopping list summary (5 columns) */}
                <div className="lg:col-span-5 bg-white/5 border border-white/5 rounded-2xl p-6 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-300 uppercase tracking-widest text-xs border-b border-white/5 pb-2">Your Luxury Selection</h4>
                    
                    <div className="space-y-3 max-h-[30vh] overflow-y-auto">
                      {cart.map((item, i) => (
                        <div key={i} className="flex justify-between text-xs font-light">
                          <span className="truncate max-w-[70%]">{item.product.name} ({item.selectedSize})</span>
                          <span className="font-mono text-gray-400">₹{item.product.price} x {item.quantity}</span>
                        </div>
                      ))}
                    </div>

                    {/* Promo Codes */}
                    <div className="pt-4 border-t border-white/5 space-y-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Apply Promotion</span>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Promo code (e.g., NIRALALUXE)"
                          value={appliedPromo}
                          onChange={(e) => setAppliedPromo(e.target.value)}
                          className="flex-1 bg-white/5 border border-white/10 p-2.5 rounded-xl text-xs focus:outline-none"
                        />
                        <button 
                          type="button" 
                          onClick={applyPromoCode}
                          className="bg-white text-black font-bold uppercase text-[9px] px-4 rounded-xl"
                        >
                          Apply
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 font-mono text-xs pt-4 border-t border-white/5">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Total Outfit value</span>
                      <span>₹{cart.reduce((a, b) => a + (b.product.price * b.quantity), 0)}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-green-500 font-bold">
                        <span>Luxe Discount Applied</span>
                        <span>-₹{discountAmount}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-sm text-white border-t border-white/10 pt-2">
                      <span>Grand Total</span>
                      <span>₹{cart.reduce((a, b) => a + (b.product.price * b.quantity), 0) - discountAmount}</span>
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>
        </div>
      )}


      {/* SHARING INVITATION MODAL */}
      {isShareOpen && shareProduct && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-55 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#050505] border border-white/10 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-black">
              <h3 className="font-bold text-xs tracking-widest uppercase text-red-500">
                {lang === 'en' ? 'Share Couture Masterpiece' : 'डिजाइनर आउटफिट शेयर करें'}
              </h3>
              <button onClick={() => { setIsShareOpen(false); setCopiedLink(false); }} className="p-1 hover:bg-white/10 rounded-full transition-all text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
              
              {/* Left Side: Elegant Passport Preview Card */}
              <div className="flex flex-col justify-between">
                <div>
                  <h4 className="text-[10px] uppercase font-bold tracking-widest text-gray-500 mb-3 text-center md:text-left">
                    {lang === 'en' ? 'Digital Fashion Passport' : 'डिजिटल फैशन इनविटेशन कार्ड'}
                  </h4>
                  <div className="relative border border-amber-500/30 rounded-2xl bg-gradient-to-b from-[#111111] to-[#070707] p-5 shadow-[0_0_25px_rgba(245,158,11,0.05)] overflow-hidden">
                    
                    {/* Golden design accent lines */}
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-500/10 to-transparent rounded-full blur-xl pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-red-600/10 to-transparent rounded-full blur-xl pointer-events-none"></div>

                    {/* Branding */}
                    <div className="text-center border-b border-white/5 pb-3 mb-4">
                      <span className="text-[11px] font-serif uppercase tracking-[0.2em] text-amber-500 font-semibold">Nirala Atelier</span>
                      <p className="text-[8px] tracking-widest uppercase text-gray-400 mt-0.5 font-mono">Haute Couture Passport</p>
                    </div>

                    {/* Outfit Main Image with Golden frame */}
                    <div className="relative aspect-[3/4] rounded-xl overflow-hidden border border-white/10 bg-neutral-900 group">
                      <img 
                        src={shareProduct.images[0]} 
                        alt={shareProduct.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      />
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black via-black/45 to-transparent p-3 text-center">
                        <span className="text-[9px] uppercase font-bold tracking-widest bg-red-600/90 text-white px-2 py-0.5 rounded">
                          {shareProduct.category} Collection
                        </span>
                      </div>
                    </div>

                    {/* Detail block with QR Code embedded */}
                    <div className="mt-4 flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <h5 className="font-serif font-bold text-sm text-white">{shareProduct.name}</h5>
                        <p className="text-[9px] text-gray-400 italic">"{shareProduct.tagline}"</p>
                        <div className="pt-1.5 flex items-baseline gap-1.5 font-mono">
                          <span className="text-sm font-bold text-amber-500">₹{shareProduct.price}</span>
                          <span className="text-[9px] text-gray-500 line-through">₹{shareProduct.originalPrice}</span>
                        </div>
                      </div>

                      {/* Embed dynamic QR code for scannability on social media */}
                      <div className="p-1.5 bg-white rounded-lg border border-amber-500/30 flex items-center justify-center shrink-0 shadow-lg">
                        <QRCode value={`${window.location.origin}?product=${shareProduct.id}`} size={64} />
                      </div>
                    </div>

                    <div className="mt-4 border-t border-white/5 pt-3 flex justify-between items-center text-[8px] font-mono text-gray-500 tracking-wider">
                      <span>REF: {shareProduct.id}</span>
                      <span>SCAN TO ORDER ONLINE</span>
                    </div>
                  </div>
                </div>

                <p className="text-[10px] text-gray-500 text-center mt-3">
                  {lang === 'en' 
                    ? '💡 Pro Tip: Take a screenshot of this gorgeous fashion card to upload on Instagram Stories or Pinterest!' 
                    : '💡 सुझाव: इस कार्ड का स्क्रीनशॉट लेकर इंस्टाग्राम स्टोरी या पिंटरेस्ट पर पोस्ट करें!'}
                </p>
              </div>

              {/* Right Side: Copy Link & Quick Social Sharing Buttons */}
              <div className="flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-[10px] uppercase font-bold tracking-widest text-gray-400 mb-1">
                      {lang === 'en' ? 'Direct Sharing Link' : 'डायरेक्ट लिंक शेयर करें'}
                    </h4>
                    <p className="text-[11px] text-gray-500 leading-relaxed font-light">
                      {lang === 'en' 
                        ? 'Share this direct shopping link with friends. When they click it, this product will open instantly!' 
                        : 'इस लिंक को दोस्तों के साथ साझा करें। क्लिक करते ही उनके फोन में यह कपड़ा तुरंत खुल जाएगा!'}
                    </p>
                  </div>

                  {/* Copy Link Input Bar */}
                  <div className="flex items-center space-x-2 bg-black border border-white/10 p-2.5 rounded-2xl">
                    <input 
                      type="text" 
                      readOnly 
                      value={`${window.location.origin}?product=${shareProduct.id}`} 
                      className="flex-1 bg-transparent text-[11px] font-mono text-gray-300 focus:outline-none overflow-x-auto truncate"
                    />
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(`${window.location.origin}?product=${shareProduct.id}`);
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2000);
                      }}
                      className={`px-3 py-1.5 rounded-xl font-bold text-[10px] tracking-wider uppercase transition-all shrink-0 cursor-pointer flex items-center space-x-1 ${
                        copiedLink ? 'bg-green-600 text-white' : 'bg-white hover:bg-neutral-200 text-black'
                      }`}
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-3 h-3 text-white" />
                          <span>{lang === 'en' ? 'Copied' : 'कॉपी हो गया'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-black" />
                          <span>{lang === 'en' ? 'Copy Link' : 'लिंक कॉपी करें'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Quick Social Shares */}
                  <div className="space-y-2.5">
                    <h5 className="text-[10px] uppercase font-bold tracking-widest text-gray-400">
                      {lang === 'en' ? 'Choose Social Platform' : 'सोशल प्लेटफॉर्म चुनें'}
                    </h5>

                    {/* WhatsApp */}
                    <a 
                      href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                        `✨ *Nirala Haute Couture* ✨\nCheck out this beautiful designer piece:\n\n👗 *${shareProduct.name}*\nPrice: ₹${shareProduct.price} (${shareProduct.discount}% OFF)\n\n👉 View & buy directly at: ${window.location.origin}?product=${shareProduct.id}`
                      )}`}
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-between p-3.5 bg-green-600/10 border border-green-600/30 hover:bg-green-600/20 text-white rounded-2xl transition-all group animate-none"
                    >
                      <div className="flex items-center space-x-3">
                        <MessageSquare className="w-5 h-5 text-green-500" />
                        <span className="text-xs font-semibold">{lang === 'en' ? 'Share on WhatsApp' : 'व्हाट्सएप पर शेयर करें'}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-500 group-hover:translate-x-1 transition-transform" />
                    </a>

                    {/* Pinterest */}
                    <a 
                      href={`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(`${window.location.origin}?product=${shareProduct.id}`)}&media=${encodeURIComponent(shareProduct.images[0])}&description=${encodeURIComponent(
                        `Look at this beautiful ${shareProduct.name} from Nirala Atelier. Only ₹${shareProduct.price}!`
                      )}`}
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-between p-3.5 bg-red-600/10 border border-red-600/30 hover:bg-red-600/20 text-white rounded-2xl transition-all group animate-none"
                    >
                      <div className="flex items-center space-x-3">
                        <Image className="w-5 h-5 text-red-500" />
                        <span className="text-xs font-semibold">{lang === 'en' ? 'Pin on Pinterest' : 'पिंटरेस्ट पर पिन करें'}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-500 group-hover:translate-x-1 transition-transform" />
                    </a>

                    {/* Twitter/X */}
                    <a 
                      href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                        `Fell in love with this gorgeous designer couture piece "${shareProduct.name}" by Nirala Atelier. Elegant, custom and premium! ✨👗`
                      )}&url=${encodeURIComponent(`${window.location.origin}?product=${shareProduct.id}`)}&hashtags=NiralaAtelier,Couture,LuxuryFashion`}
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-between p-3.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl transition-all group animate-none"
                    >
                      <div className="flex items-center space-x-3">
                        <Sparkles className="w-5 h-5 text-blue-400" />
                        <span className="text-xs font-semibold">{lang === 'en' ? 'Post on Twitter / X' : 'ट्विटर (X) पर पोस्ट करें'}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-500 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>
                </div>

                {/* Close Button at the bottom */}
                <button 
                  type="button"
                  onClick={() => setIsShareOpen(false)}
                  className="w-full py-3.5 border border-white/10 rounded-2xl text-xs font-bold uppercase tracking-widest text-gray-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                >
                  {lang === 'en' ? 'Done' : 'पूर्ण'}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}


      {/* PROFESSIONAL ADMIN / ATELIER CONSOLE */}
      {isAdminOpen && (
        <div className="fixed inset-0 bg-black/95 z-50 flex flex-col animate-in fade-in duration-300">
          
          <header className="h-20 bg-black border-b border-white/10 px-6 md:px-10 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-xl font-black text-red-500 tracking-widest">NIRALA ATELIER</span>
              <span className="bg-red-600/10 text-red-500 text-[9px] font-bold font-mono px-2 py-0.5 border border-red-600/30 uppercase tracking-wider">Operational Panel</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="text-xs text-gray-400 hidden md:inline">Logged in as Executive Chef of Clothes</span>
              <button onClick={() => setIsAdminOpen(false)} className="p-1 hover:bg-white/10 rounded-full transition-all text-white">
                <X className="w-6 h-6" />
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
            
            {/* Sidebar nav */}
            <nav className="w-full md:w-64 border-r border-white/10 bg-black/60 p-6 flex flex-col space-y-2 shrink-0">
              <button 
                onClick={() => setAdminSelectedTab('products')}
                className={`w-full text-left p-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center space-x-2 ${
                  adminSelectedTab === 'products' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>Inventory & Collection</span>
              </button>

              <button 
                onClick={() => setAdminSelectedTab('orders')}
                className={`w-full text-left p-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center space-x-2 ${
                  adminSelectedTab === 'orders' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>Orders Management</span>
              </button>

              <button 
                onClick={() => setAdminSelectedTab('customers')}
                className={`w-full text-left p-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center space-x-2 ${
                  adminSelectedTab === 'customers' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>Patrons Registry</span>
              </button>

              <button 
                onClick={() => setAdminSelectedTab('offers')}
                className={`w-full text-left p-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center space-x-2 ${
                  adminSelectedTab === 'offers' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>Promo and Offers</span>
              </button>

              <button 
                onClick={() => setAdminSelectedTab('analytics')}
                className={`w-full text-left p-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center space-x-2 ${
                  adminSelectedTab === 'analytics' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>Financial Analytics</span>
              </button>
            </nav>

            {/* Display Body */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">

              {adminSelectedTab === 'products' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <h3 className="font-bold text-base tracking-wider uppercase">Active Inventory</h3>
                    <button 
                      onClick={() => setEditingProduct({
                        name: "Nirala Luxe Apparel",
                        category: "men",
                        subCategory: "Shirt",
                        price: 1500,
                        originalPrice: 3000,
                        discount: 50,
                        images: ["https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&q=80&w=800"],
                        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-man-showing-off-his-stylish-black-shirt-41907-large.mp4",
                        threeSixtyImages: ["https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&q=80&w=800"],
                        sizes: ["S","M","L","XL"],
                        colors: [{ name: "Red Luxe", hex: "#dc2626" }],
                        stock: 50,
                        fabric: "100% Cotton",
                        washing: "Wash cool",
                        description: "Exclusive outfit designed for premium looks.",
                        tagline: "High fashion aesthetic."
                      })}
                      className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest px-4 py-2.5 flex items-center space-x-1"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Design New Piece</span>
                    </button>
                  </div>

                  {/* Create / Edit Form Overlay */}
                  {editingProduct && (
                    <form onSubmit={handleSaveProduct} className="p-6 bg-white/5 rounded-3xl border border-white/10 space-y-4 text-xs font-light max-w-2xl">
                      <h4 className="font-bold text-sm uppercase text-red-500">{editingProduct.id ? "Edit Custom Piece" : "Tailor New Design Pattern"}</h4>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-gray-400">Outfit Title</label>
                          <input 
                            type="text" 
                            value={editingProduct.name || ''} 
                            onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                            className="w-full bg-black border border-white/10 p-3 rounded-xl focus:outline-none"
                            required
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-gray-400">Atelier Sub-category</label>
                          <input 
                            type="text" 
                            value={editingProduct.subCategory || ''} 
                            onChange={(e) => setEditingProduct({ ...editingProduct, subCategory: e.target.value })}
                            className="w-full bg-black border border-white/10 p-3 rounded-xl focus:outline-none"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-gray-400">Atelier Pricing (₹)</label>
                          <input 
                            type="number" 
                            value={editingProduct.price || 0} 
                            onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                            className="w-full bg-black border border-white/10 p-3 rounded-xl focus:outline-none"
                            required
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-gray-400">Original Retail (₹)</label>
                          <input 
                            type="number" 
                            value={editingProduct.originalPrice || 0} 
                            onChange={(e) => setEditingProduct({ ...editingProduct, originalPrice: Number(e.target.value) })}
                            className="w-full bg-black border border-white/10 p-3 rounded-xl focus:outline-none"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="text-gray-400">Discount (%)</label>
                          <input 
                            type="number" 
                            value={editingProduct.discount || 0} 
                            onChange={(e) => setEditingProduct({ ...editingProduct, discount: Number(e.target.value) })}
                            className="w-full bg-black border border-white/10 p-3 rounded-xl focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-gray-400">Category Section</label>
                          <select 
                            value={editingProduct.category || 'men'} 
                            onChange={(e: any) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                            className="w-full bg-black border border-white/10 p-3 rounded-xl focus:outline-none"
                          >
                            <option value="men">Men's Collection</option>
                            <option value="women">Women's Collection</option>
                            <option value="kids">Kids Wear</option>
                            <option value="festival">Festival Special</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-gray-400">Atelier Stock</label>
                          <input 
                            type="number" 
                            value={editingProduct.stock || 0} 
                            onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                            className="w-full bg-black border border-white/10 p-3 rounded-xl focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-gray-400">Exquisite Description</label>
                        <textarea 
                          value={editingProduct.description || ''} 
                          onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                          className="w-full bg-black border border-white/10 p-3 rounded-xl focus:outline-none h-20"
                        ></textarea>
                      </div>

                      <div className="space-y-4 border-t border-b border-white/5 py-4 my-2">
                        <div>
                          <label className="text-gray-400 block mb-2 font-semibold text-xs text-red-400 uppercase tracking-wider">
                            {lang === 'en' ? '📷 Upload Outfit Photos from Gallery' : '📷 नए कपड़े की फोटो गैलरी से अपलोड करें'}
                          </label>
                          
                          {/* Main Dropzone / Click Box */}
                          <div className="relative border-2 border-dashed border-red-500/35 rounded-2xl bg-black/40 hover:bg-neutral-900/40 hover:border-red-500/80 transition-all p-6 text-center group cursor-pointer">
                            <input 
                              type="file" 
                              accept="image/*" 
                              multiple 
                              onChange={(e) => {
                                if (!e.target.files) return;
                                const files = Array.from(e.target.files) as File[];
                                const readFiles = files.map(file => {
                                  return new Promise<string>((resolve) => {
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      resolve(reader.result as string);
                                    };
                                    reader.readAsDataURL(file);
                                  });
                                });

                                Promise.all(readFiles).then(base64Images => {
                                  const currentImages = editingProduct.images || [];
                                  const updatedImages = [...currentImages, ...base64Images];
                                  setEditingProduct({
                                    ...editingProduct,
                                    images: updatedImages,
                                    threeSixtyImages: updatedImages
                                  });
                                });
                              }}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                            />
                            <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
                              <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform">
                                <Upload className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-white">
                                  {lang === 'en' ? 'Click to Select from Gallery / Camera' : 'गैलरी या कैमरा से फोटो चुनने के लिए यहाँ क्लिक करें'}
                                </p>
                                <p className="text-[10px] text-gray-500 mt-0.5">
                                  {lang === 'en' ? 'Supports JPEG, PNG, WEBP (Multiple allowed)' : 'JPEG, PNG, WEBP फ़ोटो चुन सकते हैं (एक से अधिक भी)'}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Image Thumbnail Grid with Delete option */}
                        {editingProduct.images && editingProduct.images.length > 0 && (
                          <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-bold text-gray-500 tracking-wider block">
                              {lang === 'en' ? 'Selected Photos Preview' : 'चुनी गई फ़ोटो का लाइव प्रीव्यू'}
                            </label>
                            <div className="grid grid-cols-4 gap-2">
                              {editingProduct.images.map((img, index) => (
                                <div key={index} className="relative aspect-[3/4] rounded-xl overflow-hidden border border-white/10 group bg-neutral-900">
                                  <img src={img} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updatedImages = (editingProduct.images || []).filter((_, i) => i !== index);
                                      setEditingProduct({
                                        ...editingProduct,
                                        images: updatedImages,
                                        threeSixtyImages: updatedImages
                                      });
                                    }}
                                    className="absolute top-1 right-1 p-1 rounded-full bg-black/70 hover:bg-red-600 text-white transition-colors cursor-pointer"
                                    title="Remove Photo"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                  <div className="absolute bottom-0 inset-x-0 bg-black/65 text-center py-0.5 text-[8px] font-mono text-gray-400">
                                    {index === 0 ? (lang === 'en' ? 'Main' : 'मुख्य') : `#${index + 1}`}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Fallback Option or manual text entry */}
                        <div className="space-y-1 bg-black/20 p-3 rounded-2xl border border-white/5">
                          <label className="text-gray-500 block mb-1 font-semibold text-[10px] uppercase tracking-wider">
                            {lang === 'en' ? '🔗 Or Paste Internet Photo URL (Optional)' : '🔗 या इंटरनेट फोटो का लिंक पेस्ट करें (वैकल्पिक)'}
                          </label>
                          <textarea 
                            value={editingProduct.images?.filter(img => !img.startsWith('data:')).join(', ') || ''} 
                            onChange={(e) => {
                              const urls = e.target.value.split(/,|\n/).map(url => url.trim()).filter(Boolean);
                              const localImages = (editingProduct.images || []).filter(img => img.startsWith('data:'));
                              const updatedImages = [...localImages, ...urls];
                              setEditingProduct({ ...editingProduct, images: updatedImages, threeSixtyImages: updatedImages });
                            }}
                            placeholder="https://..."
                            className="w-full bg-black border border-white/10 p-2.5 rounded-xl focus:outline-none font-mono text-[10px] h-12"
                          />
                          <div className="text-[10px] text-gray-500 mt-1 flex flex-wrap gap-2 items-center">
                            <span className="font-bold text-gray-400">{lang === 'en' ? 'Quick Presets:' : 'त्वरित शानदार प्रीसेट:'}</span>
                            <button 
                              type="button" 
                              onClick={() => {
                                const presets = ["https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800"];
                                setEditingProduct({ ...editingProduct, images: presets, threeSixtyImages: presets });
                              }}
                              className="text-amber-500 hover:text-amber-400 underline cursor-pointer"
                            >
                              Saree
                            </button>
                            <button 
                              type="button" 
                              onClick={() => {
                                const presets = ["https://images.unsplash.com/photo-1597983073492-bc24159b4c03?auto=format&fit=crop&q=80&w=800"];
                                setEditingProduct({ ...editingProduct, images: presets, threeSixtyImages: presets });
                              }}
                              className="text-amber-500 hover:text-amber-400 underline cursor-pointer"
                            >
                              Sherwani
                            </button>
                            <button 
                              type="button" 
                              onClick={() => {
                                const presets = ["https://images.unsplash.com/photo-1620012253295-c05518e993bd?auto=format&fit=crop&q=80&w=800"];
                                setEditingProduct({ ...editingProduct, images: presets, threeSixtyImages: presets });
                              }}
                              className="text-amber-500 hover:text-amber-400 underline cursor-pointer"
                            >
                              Shirt
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button type="submit" className="bg-red-600 text-white font-bold px-6 py-2.5 uppercase tracking-widest">Save Outfit</button>
                        <button type="button" onClick={() => setEditingProduct(null)} className="border border-white/10 px-6 py-2.5 text-gray-400 hover:text-white uppercase tracking-widest">Discard</button>
                      </div>
                    </form>
                  )}

                  {/* List items */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {products.map(p => (
                      <div key={p.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex space-x-4 items-center justify-between">
                        <div className="flex items-center space-x-3 min-w-0">
                          <img src={p.images[0]} alt={p.name} className="w-12 h-16 object-cover rounded-lg" />
                          <div className="min-w-0 space-y-0.5">
                            <h4 className="font-semibold text-xs text-white truncate">{p.name}</h4>
                            <span className="text-[10px] text-gray-400 uppercase font-mono">{p.subCategory} • ₹{p.price} • {p.stock} units</span>
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          <button 
                            onClick={() => setEditingProduct(p)}
                            className="p-2 border border-white/10 rounded hover:bg-white/5"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDeleteProduct(p.id)}
                            className="p-2 border border-red-950/40 rounded hover:bg-red-600/15 text-red-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminSelectedTab === 'orders' && (
                <div className="space-y-6">
                  <h3 className="font-bold text-base tracking-wider uppercase border-b border-white/5 pb-4">Patron Purchase Orders</h3>
                  
                  {orders.length === 0 ? (
                    <div className="p-12 text-center text-gray-500 text-xs">No active purchase orders registered yet. Try checking out an item first.</div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map(o => (
                        <div key={o.id} className="p-6 rounded-3xl bg-white/5 border border-white/5 space-y-4 text-xs font-light">
                          <div className="flex flex-col md:flex-row justify-between border-b border-white/5 pb-3 gap-2">
                            <div>
                              <span className="font-bold text-red-500 uppercase">Order Ref: {o.id}</span>
                              <span className="text-gray-500 ml-2">Date: {o.createdAt}</span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[10px] font-mono tracking-wider bg-white/10 text-white px-2.5 py-1 rounded uppercase font-bold">
                                {o.orderStatus}
                              </span>
                              <span className={`text-[10px] font-mono tracking-wider px-2.5 py-1 rounded uppercase font-bold ${
                                o.paymentStatus === 'Paid' ? 'bg-green-600/15 text-green-500' : 'bg-red-600/15 text-red-500'
                              }`}>
                                Payment: {o.paymentStatus}
                              </span>
                            </div>
                          </div>

                          {/* Client details */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] leading-relaxed">
                            <div>
                              <span className="font-bold text-gray-400 uppercase tracking-widest">Client Shipping</span>
                              <p className="text-white mt-0.5">{o.customerName} | {o.phone}</p>
                              <p className="text-gray-400">{o.address}, {o.city} - {o.postalCode}</p>
                            </div>

                            <div>
                              <span className="font-bold text-gray-400 uppercase tracking-widest">Select Mode: {o.paymentMethod}</span>
                              <p className="font-bold text-white text-sm mt-0.5">Total Amount: ₹{o.totalAmount}</p>
                            </div>
                          </div>

                          {/* Items summary */}
                          <div className="border-t border-white/5 pt-3 space-y-1 text-gray-400">
                            {o.items.map((it: any, i: number) => (
                              <div key={i} className="flex justify-between">
                                <span>{it.name} ({it.size}/{it.color})</span>
                                <span className="font-mono">₹{it.price} x {it.quantity}</span>
                              </div>
                            ))}
                          </div>

                          {/* Order State Controllers */}
                          <div className="border-t border-white/5 pt-4 flex flex-wrap gap-2 justify-end">
                            <button 
                              onClick={() => handleUpdateOrderStatus(o.id, 'Processing')}
                              className="bg-white/5 hover:bg-white/10 border border-white/10 text-[9px] font-bold uppercase tracking-wider px-4 py-2"
                            >
                              Approve & Tailor (Processing)
                            </button>
                            <button 
                              onClick={() => handleUpdateOrderStatus(o.id, 'Shipped')}
                              className="bg-white/5 hover:bg-white/10 border border-white/10 text-[9px] font-bold uppercase tracking-wider px-4 py-2"
                            >
                              Dispatch (Shipped)
                            </button>
                            <button 
                              onClick={() => handleUpdateOrderStatus(o.id, 'Delivered')}
                              className="bg-white/5 hover:bg-white/10 border border-white/10 text-[9px] font-bold uppercase tracking-wider px-4 py-2"
                            >
                              Fulfill (Delivered)
                            </button>
                            <button 
                              onClick={() => {
                                if (confirm("Set payment to Paid?")) {
                                  // Update payment status only
                                  fetch(`/api/orders/${o.id}/status`, {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ paymentStatus: 'Paid' })
                                  }).then(() => fetchOrders());
                                }
                              }}
                              className="bg-green-600/10 text-green-500 hover:bg-green-600/25 border border-green-600/30 text-[9px] font-bold uppercase tracking-wider px-4 py-2"
                            >
                              Confirm Payment Received
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {adminSelectedTab === 'customers' && (
                <div className="space-y-6">
                  <h3 className="font-bold text-base tracking-wider uppercase border-b border-white/5 pb-4">Patron Registry Ledger</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {customers.map(c => (
                      <div key={c.id} className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3 font-light text-xs">
                        <div className="flex justify-between border-b border-white/5 pb-2">
                          <h4 className="font-bold text-white text-sm">{c.name}</h4>
                          <span className="text-[10px] text-gray-500 font-mono">Patron since: {c.joinDate}</span>
                        </div>
                        <div className="space-y-1 font-mono text-[11px] text-gray-400">
                          <p>Email: <span className="text-white">{c.email}</span></p>
                          <p>Phone: <span className="text-white">{c.phone}</span></p>
                          <p>Total Purchases: <span className="text-white font-bold">{c.ordersCount} sessions</span></p>
                          <p>Value Contributed: <span className="text-red-500 font-bold">₹{c.totalSpent}</span></p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminSelectedTab === 'offers' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <h3 className="font-bold text-base tracking-wider uppercase">Active Promotions</h3>
                    <button 
                      onClick={() => {
                        const code = prompt("Enter custom Promo Code string (e.g., WINTER60):");
                        const title = prompt("Enter Promo Title (e.g., Seasonal Cold Blast):");
                        const desc = prompt("Enter description (e.g., Get flat 60% discount on sweaters):");
                        const discount = Number(prompt("Discount percentage integer (e.g., 60):"));
                        if (code && title && discount) {
                          fetch('/api/offers', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              code,
                              title,
                              description: desc,
                              discountPercent: discount,
                              expiryDate: "2026-12-31"
                            })
                          }).then(res => {
                            if (res.ok) fetchOffers();
                          });
                        }
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest px-4 py-2.5 flex items-center space-x-1"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Mint New Promo Code</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {offers.map(off => (
                      <div key={off.id} className="p-5 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-between">
                        <div className="space-y-2">
                          <h4 className="font-bold text-white text-sm uppercase">{off.title}</h4>
                          <span className="font-mono text-xs bg-red-600/10 border border-red-600/25 px-2 py-0.5 rounded text-red-500 font-bold uppercase inline-block">
                            {off.code}
                          </span>
                          <p className="text-[11px] text-gray-400 leading-relaxed font-light">{off.description}</p>
                        </div>

                        <div className="pt-4 border-t border-white/5 flex justify-between items-center mt-4">
                          <span className="text-xs font-mono font-bold text-white">-{off.discountPercent}% Discount</span>
                          <button 
                            onClick={() => {
                              fetch(`/api/offers/${off.id}`, { method: 'DELETE' }).then(() => fetchOffers());
                            }}
                            className="text-gray-500 hover:text-red-500 transition-colors p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminSelectedTab === 'analytics' && salesReport && (
                <div className="space-y-6">
                  <h3 className="font-bold text-base tracking-wider uppercase border-b border-white/5 pb-4">Financial Ledger & Performance</h3>
                  
                  {/* Stats Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-1.5">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Gross Sales</span>
                      <h4 className="text-xl font-black font-mono text-red-500">₹{salesReport.totalSales}</h4>
                    </div>

                    <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-1.5">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Pending Collections</span>
                      <h4 className="text-xl font-black font-mono text-white">₹{salesReport.pendingSales}</h4>
                    </div>

                    <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-1.5">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Patrons Assisted</span>
                      <h4 className="text-xl font-black font-mono text-white">{salesReport.ordersCount} Orders</h4>
                    </div>

                    <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-1.5">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Average Transaction Value</span>
                      <h4 className="text-xl font-black font-mono text-white">₹{salesReport.averageOrderValue}</h4>
                    </div>
                  </div>

                  {/* Beautiful Custom styled progress indicators as a light relational chart */}
                  <div className="p-6 rounded-3xl bg-white/5 border border-white/5 space-y-6">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-gray-300">Category Sales Breakdown</h4>
                    
                    <div className="space-y-4">
                      {Object.keys(salesReport.categorySales).map(cat => {
                        const val = salesReport.categorySales[cat] || 0;
                        const max = Math.max(...(Object.values(salesReport.categorySales) as number[])) || 1;
                        const pct = Math.round((val / max) * 100);

                        return (
                          <div key={cat} className="space-y-1">
                            <div className="flex justify-between text-xs uppercase font-mono tracking-wider">
                              <span>{cat} Collection</span>
                              <span>₹{val}</span>
                            </div>
                            <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden">
                              <div className="bg-red-600 h-full rounded-full" style={{ width: `${pct}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}


    </div>
  );
}
