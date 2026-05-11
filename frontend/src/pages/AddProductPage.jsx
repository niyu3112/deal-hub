import { useState } from "react";
import { Alert, Button, Card, Col, Form, Row } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axiosInstance from "../api/axiosInstance";

const initialForm = {
  title: "",
  price: "",
  description: "",
  image: "",
  type: "normal",
  stock: 1,
};

function AddProductPage() {
  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");

      await axiosInstance.post("/products", {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
      });

      toast.success("Product added successfully");
      navigate("/products");
    } catch (err) {
      const message = err.response?.data?.message || "Unable to add product";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Row className="justify-content-center">
      <Col lg={8} xl={7}>
        <Card className="dashboard-panel border-0 rounded-5 overflow-hidden">
          <Card.Body className="p-4 p-lg-5">
            <div className="mb-4">
              <span className="dashboard-chip" style={{ color: "#fff" }}>
                Seller Studio
              </span>
              <h1 className="section-title mt-3 mb-2">Add a new product</h1>
              <p className="text-muted mb-0">
                Create a listing that fits the current DealHub catalog and appears on the products page after save.
              </p>
            </div>

            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Row className="g-4">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Title</Form.Label>
                    <Form.Control
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="Premium Sneakers"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Price</Form.Label>
                    <Form.Control
                      name="price"
                      type="number"
                      min={0}
                      value={formData.price}
                      onChange={handleChange}
                      placeholder="2999"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={12}>
                  <Form.Group>
                    <Form.Label>Description</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={4}
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Describe your product in a few clear lines."
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Image URL</Form.Label>
                    <Form.Control
                      name="image"
                      value={formData.image}
                      onChange={handleChange}
                      placeholder="https://example.com/product-image.jpg"
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label>Type</Form.Label>
                    <Form.Select name="type" value={formData.type} onChange={handleChange}>
                      <option value="normal">Normal</option>
                      <option value="auction">Auction</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label>Stock</Form.Label>
                    <Form.Control
                      name="stock"
                      type="number"
                      min={0}
                      value={formData.stock}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <div className="d-flex flex-wrap gap-3 mt-4">
                <Button type="submit" className="market-primary-btn" disabled={submitting}>
                  {submitting ? "Saving..." : "Add Product"}
                </Button>
                <Button type="button" className="hero-secondary-btn" onClick={() => navigate("/products")}>
                  Cancel
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}

export default AddProductPage;
