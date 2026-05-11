import { Alert, Button, Col, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import Loader from "../components/Loader";
import useFetch from "../hooks/useFetch";
import { formatCurrency } from "../utils/currency";

const fallbackProducts = [
  { _id: "demo-1", title: "Runner Sneaker", image: "https://placehold.co/240x180/f7efe7/6d5ef8?text=Sneaker", price: 6500 },
  { _id: "demo-2", title: "Classic Camera", image: "https://placehold.co/240x180/f4eefc/ff8f4d?text=Camera", price: 10500 },
  { _id: "demo-3", title: "Cloud Headset", image: "https://placehold.co/240x180/f8f7ff/4cc9f0?text=Headset", price: 5300 },
  { _id: "demo-4", title: "Pocket Watch", image: "https://placehold.co/240x180/fff3e8/f59e0b?text=Watch", price: 25000 },
  { _id: "demo-5", title: "Luxury Box", image: "https://placehold.co/240x180/fcf1ec/c94b8b?text=Box", price: 25000 },
];

const featureCards = [
  {
    title: "Direct Shopping",
    description: "Add products to cart, move through checkout, and keep payment tracking simple.",
    className: "market-feature-blue",
  },
  {
    title: "Live Auctions",
    description: "Watch bids live, bid on premium products, and win exclusive event drops.",
    className: "market-feature-violet",
  },
  {
    title: "Admin Controls",
    description: "Create inventory, track auctions, and manage payments in one place.",
    className: "market-feature-gold",
  },
];

const strengths = [
  "JWT auth with role-based access",
  "Standard checkout and auction workflows",
  "Razorpay-ready order payment flow",
  "Responsive admin dashboards",
];

function HomePage() {
  const { data: products = [], loading, error } = useFetch("/products", []);
  const safeProducts = Array.isArray(products) ? products : [];
  const showcaseProducts = (safeProducts.length ? safeProducts : fallbackProducts).slice(0, 5);
  const mockupProducts = showcaseProducts.slice(0, 4);

  return (
    <div className="home-shell market-home">
      <section className="market-board">
        <div className="market-glow market-glow-left" />
        <div className="market-glow market-glow-right" />
        <div className="market-confetti market-confetti-one" />
        <div className="market-confetti market-confetti-two" />

        <Row className="g-4 align-items-center market-hero-row">
          <Col lg={5}>
            <div className="market-copy">
              <span className="market-chip">Smart commerce for deals and live bidding</span>
              <h1 className="market-title mt-4">
                Buy everyday
                <span> products.</span>
                <span> Win rare finds.</span>
              </h1>
              <p className="market-copy-text">
                Browse products, join live auctions, and manage everything in one seamless experience.
              </p>
              <div className="d-flex flex-wrap gap-3 mt-4">
                <Button as={Link} to="/products" className="market-primary-btn">
                  Browse Products
                </Button>
                <Button as={Link} to="/auctions" className="market-secondary-btn">
                  Join Auctions
                </Button>
              </div>
            </div>
          </Col>

          <Col lg={7}>
            <div className="market-mockup-zone">
              <div className="device device-back">
                <div className="device-topbar">
                  <strong>DealHub</strong>
                  <span>Home</span>
                  <span>Products</span>
                  <span>Auctions</span>
                </div>
                <div className="device-grid">
                  {mockupProducts.map((product) => (
                    <div className="device-item" key={`back-${product._id}`}>
                      <img src={product.image} alt={product.title} />
                      <p>{product.title}</p>
                      <strong>{formatCurrency(product.price)}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="device device-front">
                <div className="device-topbar compact">
                  <span>Spotlight</span>
                  <span>Premium picks</span>
                  <span>Deals</span>
                </div>
                <div className="device-grid compact-grid">
                  {mockupProducts.slice(0, 3).map((product) => (
                    <div className="device-item compact-item" key={`front-${product._id}`}>
                      <img src={product.image} alt={product.title} />
                      <strong>{formatCurrency(product.price)}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="phone-card">
                <p className="phone-title">DealHub</p>
                <div className="phone-price">{formatCurrency(mockupProducts[0]?.price || 12000)}</div>
                <div className="phone-list">
                  <span>Pro seller</span>
                  <span>10,500</span>
                  <span>21,000</span>
                  <span>25,000</span>
                </div>
              </div>
            </div>
          </Col>
        </Row>

        <div className="market-lower-grid">
          <div className="market-left-column">
            <div className="market-feature-grid">
              {featureCards.map((card) => (
                <article className={`market-feature-card ${card.className}`} key={card.title}>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </article>
              ))}
            </div>

            <div className="market-products-panel">
              <div className="market-panel-title">Featured Products</div>

              {loading ? (
                <Loader text="Loading products..." />
              ) : error ? (
                <Alert variant="danger" className="mb-0">{error}</Alert>
              ) : (
                <div className="market-product-strip">
                  {showcaseProducts.map((product) => (
                    <Link to={`/products/${product._id}`} className="market-mini-card" key={product._id}>
                      <img src={product.image} alt={product.title} />
                      <p>{product.title}</p>
                      <strong>{formatCurrency(product.price)}</strong>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="market-side-panel">
            <div className="market-side-card">
              <h3>Why Teams Choose DealHub</h3>
              <ul className="market-strength-list">
                {strengths.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="market-pulse-card">
              <h4>Pulse Highlights</h4>
              <p>24/7 Auctions & shopping</p>
              <p>Secure, Razorpay-ready payments</p>
              <p>Responsive admin dashboards</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
