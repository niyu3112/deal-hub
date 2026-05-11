import { Alert, Badge, Col, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import useFetch from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/currency";

function UserDashboardPage() {
  const { user } = useAuth();
  const { data: orders = [], loading, error } = useFetch("/orders/my-orders", []);
  const { data: products = [], loading: productsLoading, error: productsError } = useFetch("/products/my-products", []);

  const safeOrders = Array.isArray(orders) ? orders : [];
  const safeProducts = Array.isArray(products) ? products : [];

  if (loading || productsLoading) {
    return <Loader text="Loading dashboard..." />;
  }

  const totalSpent = safeOrders.reduce((sum, order) => sum + order.totalAmount, 0);
  const paidOrders = safeOrders.filter((order) => order.paymentStatus === "paid").length;
  const recentOrders = safeOrders.slice(0, 4);
  const latestOrder = safeOrders[0];
  const pendingProducts = safeProducts.filter((product) => (product.approvalStatus || "approved") === "pending").length;
  const approvedProducts = safeProducts.filter((product) => (product.approvalStatus || "approved") === "approved").length;
  const rejectedProducts = safeProducts.filter((product) => (product.approvalStatus || "approved") === "rejected").length;

  return (
    <div className="dashboard-shell user-dashboard">
      <section className="dashboard-hero rounded-5 p-4 p-lg-5 mb-4">
        <Row className="g-4 align-items-center">
          <Col lg={7}>
            <span className="dashboard-chip">Seller cockpit</span>
            <h1 className="display-6 fw-bold mt-3 mb-2">Welcome back, {user?.name}</h1>
            <p className="dashboard-subtitle mb-4">
              Track your orders, monitor product approvals, and see exactly what is live, pending, or rejected.
            </p>
            <div className="dashboard-stat-row">
              <div className="dashboard-stat-card">
                <span className="dashboard-stat-label">Orders placed</span>
                <strong>{safeOrders.length}</strong>
              </div>
              <div className="dashboard-stat-card">
                <span className="dashboard-stat-label">My products</span>
                <strong>{safeProducts.length}</strong>
              </div>
              <div className="dashboard-stat-card">
                <span className="dashboard-stat-label">Total spent</span>
                <strong>{formatCurrency(totalSpent)}</strong>
              </div>
            </div>
          </Col>
          <Col lg={5}>
            <div className="dashboard-profile-card">
              <p className="dashboard-mini-label">Account profile</p>
              <h3 className="mb-1">{user?.name}</h3>
              <p className="text-muted mb-3">{user?.email}</p>
              <div className="dashboard-profile-grid">
                <div>
                  <span className="dashboard-mini-label">Role</span>
                  <p className="mb-0 text-capitalize">{user?.role}</p>
                </div>
                <div>
                  <span className="dashboard-mini-label">Latest order</span>
                  <p className="mb-0">{latestOrder ? latestOrder._id.slice(-8) : "None yet"}</p>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </section>

      {(error || productsError) && <Alert variant="danger">{error || productsError}</Alert>}

      <Row className="g-4">
        <Col lg={8}>
          <section className="dashboard-panel rounded-5 p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <p className="dashboard-mini-label mb-1">My products</p>
                <h3 className="mb-0">Approval tracker</h3>
              </div>
              <Link to="/add-product" className="dashboard-link">
                Add another product
              </Link>
            </div>

            {safeProducts.length === 0 ? (
              <EmptyState title="No submitted products yet" description="Your submitted products will appear here with approval status." />
            ) : (
              <div className="approval-queue-list">
                {safeProducts.map((product) => {
                  const status = product.approvalStatus || "approved";
                  return (
                    <article className="approval-card" key={product._id}>
                      <div className="approval-card-top">
                        <div>
                          <h5 className="mb-1">{product.title}</h5>
                          <p className="text-muted small mb-1">
                            {formatCurrency(product.price)} • {product.type} • Stock {product.stock}
                          </p>
                          <p className="text-muted small mb-0">
                            Submitted {new Date(product.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge
                          bg={status === "approved" ? "success" : status === "rejected" ? "danger" : "warning"}
                          text={status === "pending" ? "dark" : "light"}
                          className="text-capitalize"
                        >
                          {status}
                        </Badge>
                      </div>
                      <p className="approval-description mb-2">{product.description || "No description provided."}</p>
                      {status === "rejected" && product.rejectionReason && (
                        <div className="rejection-reason-box">
                          <span className="dashboard-mini-label">Rejection reason</span>
                          <p className="mb-0">{product.rejectionReason}</p>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </Col>
        <Col lg={4}>
          <section className="dashboard-side-stack">
            <div className="dashboard-panel rounded-5 p-4">
              <p className="dashboard-mini-label mb-1">Product pulse</p>
              <h3 className="mb-3">Approval summary</h3>
              <div className="pulse-list">
                <div className="pulse-row">
                  <span>Pending review</span>
                  <strong>{pendingProducts}</strong>
                </div>
                <div className="pulse-row">
                  <span>Approved listings</span>
                  <strong>{approvedProducts}</strong>
                </div>
                <div className="pulse-row">
                  <span>Rejected listings</span>
                  <strong>{rejectedProducts}</strong>
                </div>
                <div className="pulse-row">
                  <span>Paid orders</span>
                  <strong>{paidOrders}</strong>
                </div>
              </div>
            </div>

            <div className="dashboard-panel rounded-5 p-4">
              <p className="dashboard-mini-label mb-1">Quick launch</p>
              <h3 className="mb-3">What do you want to do next?</h3>
              <div className="quick-link-grid">
                <Link to="/add-product" className="quick-link-card">
                  <span>Submit a listing</span>
                  <strong>Add Product</strong>
                </Link>
                <Link to="/products" className="quick-link-card">
                  <span>View approved catalog</span>
                  <strong>Products</strong>
                </Link>
                <Link to="/cart" className="quick-link-card">
                  <span>Review your bag</span>
                  <strong>Cart</strong>
                </Link>
              </div>
            </div>

            <div className="dashboard-panel rounded-5 p-4">
              <p className="dashboard-mini-label mb-1">Recent activity</p>
              <h3 className="mb-3">Order timeline</h3>
              {recentOrders.length === 0 ? (
                <EmptyState title="No orders yet" description="Your recent orders will appear here." />
              ) : (
                <div className="dashboard-timeline">
                  {recentOrders.map((order) => (
                    <article className="timeline-card" key={order._id}>
                      <div className="timeline-marker" />
                      <div className="timeline-content">
                        <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
                          <div>
                            <p className="mb-1 fw-semibold">Order #{order._id.slice(-8)}</p>
                            <p className="text-muted mb-2">
                              {new Date(order.createdAt).toLocaleDateString()} • {order.products.length} item(s)
                            </p>
                          </div>
                          <Badge
                            bg={
                              order.paymentStatus === "paid"
                                ? "success"
                                : order.paymentStatus === "failed"
                                  ? "danger"
                                  : "warning"
                            }
                            text={order.paymentStatus === "pending" ? "dark" : "light"}
                            className="text-capitalize"
                          >
                            {order.paymentStatus}
                          </Badge>
                        </div>
                        <div className="d-flex justify-content-between align-items-center mt-2">
                          <span className="dashboard-mini-label">Bill total</span>
                          <strong>{formatCurrency(order.totalAmount)}</strong>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        </Col>
      </Row>
    </div>
  );
}

export default UserDashboardPage;
