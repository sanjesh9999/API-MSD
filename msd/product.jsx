import React, { useEffect, useState } from "react";

const API_BASE = "https://your-api-url.com"; // Replace with your API URL

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [order, setOrder] = useState(null);
  const [orderIdInput, setOrderIdInput] = useState("");
  const [orderStatus, setOrderStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch all products
  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/products`);
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error("Failed to fetch products", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  // Add product to cart
  const addToCart = (product) => {
    setCart((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  // Remove from cart
  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // Create order
  const createOrder = async () => {
    if (cart.length === 0) return alert("Cart is empty");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart }),
      });
      const data = await res.json();
      setOrder(data);
      setCart([]);
    } catch (err) {
      console.error("Failed to create order", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch order status by ID
  const fetchOrderStatus = async () => {
    if (!orderIdInput) return alert("Enter order ID");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/orders/${orderIdInput}`);
      if (!res.ok) throw new Error("Order not found");
      const data = await res.json();
      setOrderStatus(data);
    } catch (err) {
      alert(err.message);
      setOrderStatus(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: "auto", fontFamily: "Arial, sans-serif" }}>
      <h1>Simple E-Commerce</h1>

      <h2>Products</h2>
      {loading && <p>Loading...</p>}
      <ul>
        {products.map((p) => (
          <li key={p.id}>
            {p.name} - ${p.price.toFixed(2)}{" "}
            <button onClick={() => addToCart(p)}>Add to cart</button>
          </li>
        ))}
      </ul>

      <h2>Cart</h2>
      {cart.length === 0 ? (
        <p>Cart is empty</p>
      ) : (
        <ul>
          {cart.map((item) => (
            <li key={item.id}>
              {item.name} x {item.qty} - ${(item.price * item.qty).toFixed(2)}{" "}
              <button onClick={() => removeFromCart(item.id)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      <button onClick={createOrder} disabled={cart.length === 0 || loading}>
        Create Order
      </button>

      {order && (
        <div>
          <h2>Order Created</h2>
          <p>Order ID: {order.id}</p>
          <p>Status: {order.status}</p>
        </div>
      )}

      <h2>Track Order Status</h2>
      <input
        type="text"
        placeholder="Enter Order ID"
        value={orderIdInput}
        onChange={(e) => setOrderIdInput(e.target.value)}
      />
      <button onClick={fetchOrderStatus} disabled={loading}>
        Track
      </button>
      {orderStatus && (
        <div>
          <h3>Order {orderStatus.id}</h3>
          <p>Status: {orderStatus.status}</p>
          <p>Items:</p>
          <ul>
            {orderStatus.items.map((item) => (
              <li key={item.id}>
                {item.name} x {item.qty}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
