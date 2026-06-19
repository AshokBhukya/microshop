import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || '';

function App() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [tab, setTab] = useState('products');
  const [loading, setLoading] = useState(true);
  const [orderForm, setOrderForm] = useState({ name: '', email: '' });
  const [orderSuccess, setOrderSuccess] = useState(null);

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/products`);
      setProducts(res.data.data);
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/orders`);
      setOrders(res.data.data);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    }
  };

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product_id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product_id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product_id: product.id, name: product.name, price: product.price, quantity: 1 }];
    });
  };

  const placeOrder = async () => {
    if (!orderForm.name || !orderForm.email) return;
    try {
      const res = await axios.post(`${API_BASE}/api/orders`, {
        customer_name: orderForm.name,
        customer_email: orderForm.email,
        items: cart.map(({ product_id, quantity }) => ({ product_id, quantity }))
      });
      setOrderSuccess(res.data.data);
      setCart([]);
      setOrderForm({ name: '', email: '' });
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to place order');
    }
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div>
      <nav className="navbar">
        <h1>MicroShop</h1>
        <span className="cart-badge">{cart.length} items | Rs.{total.toFixed(2)}</span>
      </nav>
      <div className="container">
        <div className="tabs">
          <button className={`tab ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>Products</button>
          <button className={`tab ${tab === 'cart' ? 'active' : ''}`} onClick={() => setTab('cart')}>Cart ({cart.length})</button>
          <button className={`tab ${tab === 'orders' ? 'active' : ''}`} onClick={() => { setTab('orders'); fetchOrders(); }}>Orders</button>
        </div>

        {tab === 'products' && (
          loading ? <p className="status">Loading products...</p> :
          <div className="products-grid">
            {products.map(p => (
              <div key={p.id} className="product-card">
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <div className="price">Rs.{Number(p.price).toFixed(2)}</div>
                <div className="stock">Stock: {p.stock}</div>
                <button className="btn" onClick={() => addToCart(p)} disabled={p.stock === 0}>
                  {p.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'cart' && (
          <div className="order-form">
            <h2 style={{marginBottom: 16}}>Your Cart</h2>
            {cart.length === 0 ? <p className="status">Cart is empty</p> : (
              <>
                {cart.map(item => (
                  <div key={item.product_id} style={{ padding: '12px 0', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{item.name} x {item.quantity}</span>
                    <span>Rs.{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div style={{ padding: '12px 0', fontWeight: 700, textAlign: 'right' }}>Total: Rs.{total.toFixed(2)}</div>
                <input placeholder="Your Name" value={orderForm.name} onChange={e => setOrderForm({ ...orderForm, name: e.target.value })} />
                <input placeholder="Your Email" value={orderForm.email} onChange={e => setOrderForm({ ...orderForm, email: e.target.value })} />
                <button className="btn" onClick={placeOrder}>Place Order</button>
              </>
            )}
            {orderSuccess && (
              <div className="order-success">
                Order #{orderSuccess.id} confirmed! Total: Rs.{Number(orderSuccess.total_amount).toFixed(2)}
              </div>
            )}
          </div>
        )}

        {tab === 'orders' && (
          <div className="order-form">
            <h2 style={{marginBottom: 16}}>Order History</h2>
            {orders.length === 0 ? <p className="status">No orders yet</p> :
              orders.map(o => (
                <div key={o.id} style={{ padding: '12px 0', borderBottom: '1px solid #eee' }}>
                  <strong>Order #{o.id}</strong> - Rs.{Number(o.total_amount).toFixed(2)}
                  <span style={{ float: 'right', color: o.status === 'confirmed' ? '#28a745' : '#666' }}>{o.status}</span>
                  <div style={{ fontSize: '0.8rem', color: '#888' }}>{o.customer_name} - {new Date(o.created_at).toLocaleDateString()}</div>
                </div>
              ))
            }
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
