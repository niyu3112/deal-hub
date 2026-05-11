import { useState } from "react";
import { Alert, Badge, Button, Card, Col, Form, Row } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import Loader from "../components/Loader";
import useFetch from "../hooks/useFetch";
import { useCart } from "../context/CartContext";
import { formatCurrency } from "../utils/currency";

function ProductDetailsPage() {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);
  const { data: product, loading, error } = useFetch(`/products/${id}`, [id]);
  const { addToCart } = useCart();

  if (loading) {
    return <Loader text="Loading product..." />;
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  return (
    <Card className="border-0 shadow-sm rounded-4 overflow-hidden">
      <Row className="g-0">
        <Col md={5}>
          <img
            src={
              product.image
                ? `http://localhost:5000${product.image}`
                : "https://placehold.co/900x700?text=DealHub"
            }
            alt={product.title}
            className="w-100 h-100 object-fit-cover"
          />
        </Col>
        <Col md={7}>
          <Card.Body className="p-4 p-lg-5">
            <Badge
              bg={product.type === "auction" ? "warning" : "success"}
              text={product.type === "auction" ? "dark" : "light"}
            >
              {product.type}
            </Badge>
            <h2 className="mt-3">{product.title}</h2>
            <p className="text-muted">{product.description}</p>
            <h3 className="mb-3">{formatCurrency(product.price)}</h3>
            <p className="text-muted">Available stock: {product.stock}</p>

            {product.type === "normal" ? (
              <div className="d-flex flex-wrap gap-3 align-items-end">
                <Form.Group style={{ maxWidth: 140 }}>
                  <Form.Label>Quantity</Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                  />
                </Form.Group>
                <Button variant="dark" onClick={() => addToCart(product, quantity)}>
                  Add to Cart
                </Button>
              </div>
            ) : (
              <div className="auction-cta rounded-4 p-3 mt-3">
                <p className="mb-2">
                  Highest bid: {formatCurrency(product.auction?.highestBid?.amount || product.price)}
                </p>
                <Button as={Link} to="/auctions" variant="warning">
                  Go to Auctions
                </Button>
              </div>
            )}
          </Card.Body>
        </Col>
      </Row>
    </Card>
  );
}

export default ProductDetailsPage;
