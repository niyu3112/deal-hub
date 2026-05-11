import { useState } from "react";
import { Alert, Button, Card, Col, Form, Row, Table } from "react-bootstrap";
import { toast } from "react-toastify";
import axiosInstance from "../api/axiosInstance";
import EmptyState from "../components/EmptyState";
import { useCart } from "../context/CartContext";
import { formatCurrency } from "../utils/currency";

function CartPage() {
  const { items, total, updateQuantity, removeFromCart, clearCart } = useCart();
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadRazorpay = () =>
    new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handleCheckout = async () => {
    try {
      setLoading(true);
      setError("");

      const orderResponse = await axiosInstance.post("/orders", {
        products: items.map((item) => ({ product: item._id, quantity: item.quantity })),
        shippingAddress: address,
      });

      const backendOrder = orderResponse.data.data;
      const paymentResponse = await axiosInstance.post("/payments/create-order", {
        orderId: backendOrder._id,
      });

      const scriptLoaded = await loadRazorpay();
      if (!scriptLoaded) {
        throw new Error("Razorpay SDK failed to load");
      }

      const options = {
        key: paymentResponse.data.data.key || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: paymentResponse.data.data.amount,
        currency: paymentResponse.data.data.currency,
        name: "DealHub",
        description: "DealHub order payment",
        order_id: paymentResponse.data.data.razorpayOrderId,
        handler: async (response) => {
          await axiosInstance.post("/payments/verify", {
            orderId: backendOrder._id,
            ...response,
          });
          toast.success("Payment completed successfully");
          clearCart();
        },
        theme: {
          color: "#1f2937",
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Checkout failed");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Add some products before placing an order."
      />
    );
  }

  return (
    <Row className="g-4">
      <Col lg={8}>
        <Card className="border-0 shadow-sm rounded-4">
          <Card.Body>
            <h3 className="mb-3">Cart Items</h3>
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>{item.title}</td>
                    <td>{formatCurrency(item.price)}</td>
                    <td style={{ maxWidth: 120 }}>
                      <Form.Control
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item._id, Number(e.target.value))}
                      />
                    </td>
                    <td>{formatCurrency(item.price * item.quantity)}</td>
                    <td>
                      <Button variant="outline-danger" size="sm" onClick={() => removeFromCart(item._id)}>
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      </Col>
      <Col lg={4}>
        <Card className="border-0 shadow-sm rounded-4">
          <Card.Body>
            <h3>Order Summary</h3>
            <p className="text-muted">Complete your purchase with Razorpay.</p>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form.Group className="mb-3">
              <Form.Label>Shipping Address</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter complete delivery address"
              />
            </Form.Group>
            <div className="d-flex justify-content-between fw-semibold mb-3">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
            <Button
              variant="dark"
              className="w-100"
              disabled={loading || !address.trim()}
              onClick={handleCheckout}
            >
              {loading ? "Processing..." : "Pay with Razorpay"}
            </Button>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}

export default CartPage;
