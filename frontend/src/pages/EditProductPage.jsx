import { useEffect, useState } from "react";
import { Alert, Button, Card, Col, Form, Row } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import axiosInstance from "../api/axiosInstance";
import Loader from "../components/Loader";

const initialForm = {
  title: "",
  price: "",
  description: "",
  image: "",
  type: "normal",
  stock: 0,
};

function EditProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const response = await axiosInstance.get("/products/admin/all");
        const products = response.data.data || [];
        const product = products.find((item) => item._id === id);

        if (!product) {
          throw new Error("Product not found");
        }

        setFormData({
          title: product.title || "",
          price: product.price || "",
          description: product.description || "",
          image: product.image || "",
          type: product.type || "normal",
          stock: product.stock ?? 0,
        });
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Unable to load product");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      await axiosInstance.put(`/products/${id}`, {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
      });
      toast.success("Product updated successfully");
      navigate("/admin");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update product");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader text="Loading product editor..." />;
  }

  return (
    <Row className="justify-content-center">
      <Col lg={8} xl={7}>
        <Card className="dashboard-panel border-0 rounded-5 overflow-hidden">
          <Card.Body className="p-4 p-lg-5">
            <div className="mb-4">
              <span className="dashboard-chip" style={{ color: "#fff" }}>
                Admin Editor
              </span>
              <h1 className="section-title mt-3 mb-2">Edit product</h1>
              <p className="text-muted mb-0">
                Adjust the listing and send rejected products back into the approval flow when needed.
              </p>
            </div>

            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Row className="g-4">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Title</Form.Label>
                    <Form.Control name="title" value={formData.title} onChange={handleChange} required />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Price</Form.Label>
                    <Form.Control name="price" type="number" min={0} value={formData.price} onChange={handleChange} required />
                  </Form.Group>
                </Col>
                <Col md={12}>
                  <Form.Group>
                    <Form.Label>Description</Form.Label>
                    <Form.Control as="textarea" rows={4} name="description" value={formData.description} onChange={handleChange} />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Image URL</Form.Label>
                    <Form.Control name="image" value={formData.image} onChange={handleChange} />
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
                    <Form.Control name="stock" type="number" min={0} value={formData.stock} onChange={handleChange} />
                  </Form.Group>
                </Col>
              </Row>

              <div className="d-flex flex-wrap gap-3 mt-4">
                <Button type="submit" className="market-primary-btn" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
                <Button type="button" className="hero-secondary-btn" onClick={() => navigate("/admin")}>
                  Back to Admin
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}

export default EditProductPage;
