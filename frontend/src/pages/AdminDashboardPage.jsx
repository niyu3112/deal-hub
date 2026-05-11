import { useEffect, useMemo, useState } from "react";
import { Alert, Badge, Button, Col, Form, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import axiosInstance from "../api/axiosInstance";
import Loader from "../components/Loader";
import useFetch from "../hooks/useFetch";
import { formatCurrency } from "../utils/currency";

const initialForm = {
  title: "",
  price: "",
  description: "",
  type: "normal",
  stock: 1,
  endsAt: "",
};

function AdminDashboardPage() {
  const {
    data: products = [],
    loading: productsLoading,
    error: productsError,
    setData: setProducts,
  } = useFetch("/products/admin/all", []);
  const {
    data: orders = [],
    loading: ordersLoading,
    error: ordersError,
    setData: setOrders,
  } = useFetch("/orders", []);
  const [formData, setFormData] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [pageError, setPageError] = useState("");
  const [approvingProductId, setApprovingProductId] = useState("");
  const [rejectionReasons, setRejectionReasons] = useState({});

  const safeProducts = Array.isArray(products) ? products : [];
  const safeOrders = Array.isArray(orders) ? orders : [];

  useEffect(() => {
    if (productsError || ordersError) {
      setPageError(productsError || ordersError);
    }
  }, [productsError, ordersError]);

  const handleCreateProduct = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      setPageError("");

      const formPayload = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== "" && value !== null && value !== undefined) {
          formPayload.append(key, value);
        }
      });

      if (imageFile) {
        formPayload.append("image", imageFile);
      }

      const response = await axiosInstance.post("/products", formPayload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setProducts((current) => [response.data.data, ...(Array.isArray(current) ? current : [])]);
      setFormData(initialForm);
      setImageFile(null);
      toast.success(response.data.message || "Product created successfully");
    } catch (err) {
      setPageError(err.response?.data?.message || "Unable to create product");
    } finally {
      setSubmitting(false);
    }
  };

  const handleOrderStatus = async (orderId, paymentStatus) => {
    try {
      const response = await axiosInstance.patch(`/orders/${orderId}/status`, { paymentStatus });
      setOrders((current) =>
        (Array.isArray(current) ? current : []).map((order) =>
          order._id === orderId ? response.data.data : order
        )
      );
      toast.success("Order status updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to update order");
    }
  };

  const handleApproval = async (productId, approvalStatus) => {
    try {
      setApprovingProductId(`${productId}-${approvalStatus}`);
      const response = await axiosInstance.patch(`/products/${productId}/approval`, {
        approvalStatus,
        rejectionReason: rejectionReasons[productId] || "",
      });

      setProducts((current) =>
        (Array.isArray(current) ? current : []).map((product) =>
          product._id === productId ? response.data.data : product
        )
      );

      setRejectionReasons((current) => ({ ...current, [productId]: "" }));
      toast.success(response.data.message || "Product approval updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to update approval");
    } finally {
      setApprovingProductId("");
    }
  };

  const handleDeleteProduct = async (productId) => {
    try {
      await axiosInstance.delete(`/products/${productId}`);
      setProducts((current) =>
        (Array.isArray(current) ? current : []).filter((product) => product._id !== productId)
      );
      toast.success("Product deleted successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to delete product");
    }
  };

  const stats = useMemo(() => {
    const auctionCount = safeProducts.filter((product) => product.type === "auction").length;
    const pendingApprovalCount = safeProducts.filter(
      (product) => (product.approvalStatus || "approved") === "pending"
    ).length;
    const lowStockCount = safeProducts.filter(
      (product) => (product.approvalStatus || "approved") === "approved" && Number(product.stock) <= 2
    ).length;
    const revenue = safeOrders
      .filter((order) => order.paymentStatus === "paid")
      .reduce((sum, order) => sum + order.totalAmount, 0);

    return {
      auctionCount,
      pendingApprovalCount,
      lowStockCount,
      revenue,
    };
  }, [safeProducts, safeOrders]);

  const pendingProducts = safeProducts.filter(
    (product) => (product.approvalStatus || "approved") === "pending"
  );
  const approvedProducts = safeProducts.filter(
    (product) => (product.approvalStatus || "approved") === "approved"
  );

  if (productsLoading || ordersLoading) {
    return <Loader text="Loading admin dashboard..." />;
  }

  return (
    <div className="dashboard-shell admin-dashboard">
      <section className="dashboard-hero admin-hero rounded-5 p-4 p-lg-5 mb-4">
        <Row className="g-4 align-items-end">
          <Col lg={8}>
            <span className="dashboard-chip">Operations deck</span>
            <h1 className="display-6 fw-bold mt-3 mb-2">DealHub Control Room</h1>
            <p className="dashboard-subtitle mb-4">
              Review seller submissions, approve product launches, and keep orders moving from a single command center.
            </p>
            <div className="dashboard-stat-row">
              <div className="dashboard-stat-card">
                <span className="dashboard-stat-label">Catalog size</span>
                <strong>{safeProducts.length}</strong>
              </div>
              <div className="dashboard-stat-card">
                <span className="dashboard-stat-label">Pending approvals</span>
                <strong>{stats.pendingApprovalCount}</strong>
              </div>
              <div className="dashboard-stat-card">
                <span className="dashboard-stat-label">Paid revenue</span>
                <strong>{formatCurrency(stats.revenue)}</strong>
              </div>
            </div>
          </Col>
          <Col lg={4}>
            <div className="dashboard-profile-card admin-profile">
              <p className="dashboard-mini-label">Pressure points</p>
              <div className="pulse-list">
                <div className="pulse-row">
                  <span>Low stock products</span>
                  <strong>{stats.lowStockCount}</strong>
                </div>
                <div className="pulse-row">
                  <span>Auction items</span>
                  <strong>{stats.auctionCount}</strong>
                </div>
                <div className="pulse-row">
                  <span>Pending payments</span>
                  <strong>{safeOrders.filter((order) => order.paymentStatus === "pending").length}</strong>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </section>

      {pageError && <Alert variant="danger">{pageError}</Alert>}

      <Row className="g-4">
        <Col xl={4}>
          <section className="dashboard-panel rounded-5 p-4 h-100">
            <p className="dashboard-mini-label mb-1">Create inventory</p>
            <h3 className="mb-4">Launch a new listing</h3>
            <Form onSubmit={handleCreateProduct}>
              <Form.Group className="mb-3">
                <Form.Label>Title</Form.Label>
                <Form.Control
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Price</Form.Label>
                <Form.Control
                  type="number"
                  required
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </Form.Group>
              <Row className="g-3">
                <Col sm={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Type</Form.Label>
                    <Form.Select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    >
                      <option value="normal">Normal</option>
                      <option value="auction">Auction</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col sm={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Stock</Form.Label>
                    <Form.Control
                      type="number"
                      min={0}
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    />
                  </Form.Group>
                </Col>
              </Row>
              {formData.type === "auction" && (
                <Form.Group className="mb-3">
                  <Form.Label>Auction End Time</Form.Label>
                  <Form.Control
                    type="datetime-local"
                    value={formData.endsAt}
                    onChange={(e) => setFormData({ ...formData, endsAt: e.target.value })}
                  />
                </Form.Group>
              )}
              <Form.Group className="mb-4">
                <Form.Label>Image Upload</Form.Label>
                <Form.Control type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} />
              </Form.Group>
              <Button type="submit" variant="dark" className="w-100 dashboard-action-btn" disabled={submitting}>
                {submitting ? "Publishing..." : "Create Product"}
              </Button>
            </Form>
          </section>
        </Col>

        <Col xl={8}>
          <div className="dashboard-side-stack">
            <section className="dashboard-panel rounded-5 p-4">
              <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
                <div>
                  <p className="dashboard-mini-label mb-1">Approval queue</p>
                  <h3 className="mb-0">Seller product submissions</h3>
                </div>
                <span className="dashboard-mini-label">{pendingProducts.length} waiting review</span>
              </div>

              {pendingProducts.length === 0 ? (
                <Alert variant="success" className="mb-0">
                  No pending products right now. Everything is up to date.
                </Alert>
              ) : (
                <div className="approval-queue-list">
                  {pendingProducts.map((product) => (
                    <article className="approval-card" key={product._id}>
                      <div className="approval-card-top">
                        <div>
                          <h5 className="mb-1">{product.title}</h5>
                          <p className="text-muted small mb-1">
                            Seller: {product.sellerId?.name || "Unknown"} • {formatCurrency(product.price)}
                          </p>
                          <p className="text-muted small mb-0">
                            {product.type} • Stock {product.stock}
                          </p>
                        </div>
                        <Badge bg="warning" text="dark">
                          Pending
                        </Badge>
                      </div>
                      <p className="approval-description mb-3">{product.description || "No description provided."}</p>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        className="mb-3"
                        placeholder="Write rejection reason if needed"
                        value={rejectionReasons[product._id] || ""}
                        onChange={(e) =>
                          setRejectionReasons((current) => ({ ...current, [product._id]: e.target.value }))
                        }
                      />
                      <div className="d-flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          className="market-primary-btn"
                          disabled={approvingProductId === `${product._id}-approved`}
                          onClick={() => handleApproval(product._id, "approved")}
                        >
                          {approvingProductId === `${product._id}-approved` ? "Approving..." : "Approve"}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline-danger"
                          disabled={approvingProductId === `${product._id}-rejected`}
                          onClick={() => handleApproval(product._id, "rejected")}
                        >
                          {approvingProductId === `${product._id}-rejected` ? "Rejecting..." : "Reject"}
                        </Button>
                        <Button
                          as={Link}
                          to={`/admin/products/${product._id}/edit`}
                          size="sm"
                          variant="outline-dark"
                        >
                          Edit
                        </Button>
                        <Button size="sm" variant="outline-secondary" onClick={() => handleDeleteProduct(product._id)}>
                          Delete
                        </Button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="dashboard-panel rounded-5 p-4">
              <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
                <div>
                  <p className="dashboard-mini-label mb-1">Approved inventory</p>
                  <h3 className="mb-0">Live product watchlist</h3>
                </div>
                <span className="dashboard-mini-label">{approvedProducts.length} approved products</span>
              </div>
              <div className="inventory-grid">
                {approvedProducts.slice(0, 6).map((product) => (
                  <article className="inventory-card" key={product._id}>
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div>
                        <h5 className="mb-1">{product.title}</h5>
                        <p className="text-muted small mb-2">{formatCurrency(product.price)}</p>
                        <p className="text-muted small mb-0">Seller: {product.sellerId?.name || "Unknown"}</p>
                      </div>
                      <Badge
                        bg={product.type === "auction" ? "warning" : "success"}
                        text={product.type === "auction" ? "dark" : "light"}
                        className="text-capitalize"
                      >
                        {product.type}
                      </Badge>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-3">
                      <span className="dashboard-mini-label">Stock</span>
                      <strong className={Number(product.stock) <= 2 ? "text-danger" : ""}>{product.stock}</strong>
                    </div>
                    <div className="d-flex gap-2 mt-3">
                      <Button as={Link} to={`/admin/products/${product._id}/edit`} size="sm" variant="outline-dark">
                        Edit
                      </Button>
                      <Button size="sm" variant="outline-secondary" onClick={() => handleDeleteProduct(product._id)}>
                        Delete
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="dashboard-panel rounded-5 p-4">
              <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
                <div>
                  <p className="dashboard-mini-label mb-1">Order control</p>
                  <h3 className="mb-0">Payment queue</h3>
                </div>
                <span className="dashboard-mini-label">{safeOrders.length} orders tracked</span>
              </div>
              <div className="order-command-list">
                {safeOrders.map((order) => (
                  <article className="order-command-card" key={order._id}>
                    <div className="order-command-main">
                      <div>
                        <p className="mb-1 fw-semibold">{order.user?.name || "Customer"}</p>
                        <p className="text-muted small mb-0">
                          #{order._id.slice(-8)} • {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-end">
                        <p className="mb-1 fw-semibold">{formatCurrency(order.totalAmount)}</p>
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
                    </div>
                    <Form.Select
                      size="sm"
                      value={order.paymentStatus}
                      onChange={(e) => handleOrderStatus(order._id, e.target.value)}
                      className="order-status-select"
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="failed">Failed</option>
                    </Form.Select>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </Col>
      </Row>
    </div>
  );
}

export default AdminDashboardPage;
