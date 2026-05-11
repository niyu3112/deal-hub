import { Badge, Button, Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function ProductCard({ product }) {
  const { addToCart } = useCart();

  if (!product) {
    return null;
  }

  return (
    <Card className="product-card h-100 border-0 shadow-sm">
      <Card.Img
        variant="top"
        src={
          product.image
            ? `http://localhost:5000${product.image}`
            : "https://placehold.co/600x400?text=DealHub"
        }
        alt={product.title}
        className="product-image"
      />
      <Card.Body className="d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <Card.Title className="mb-0">{product.title}</Card.Title>
          <Badge
            bg={product.type === "auction" ? "warning" : "success"}
            text={product.type === "auction" ? "dark" : "light"}
          >
            {product.type}
          </Badge>
        </div>
        <Card.Text className="text-muted flex-grow-1">
          {product.description?.slice(0, 90) || "No description"}...
        </Card.Text>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="fw-bold">Rs. {product.price}</span>
          <small className="text-muted">Stock: {product.stock}</small>
        </div>
        <div className="d-flex gap-2">
          <Button as={Link} to={`/products/${product._id}`} variant="outline-dark" className="w-100">
            View
          </Button>
          {product.type === "normal" ? (
            <Button variant="dark" className="w-100" onClick={() => addToCart(product)}>
              Add to Cart
            </Button>
          ) : (
            <Button as={Link} to="/auctions" variant="warning" className="w-100">
              Bid Now
            </Button>
          )}
        </div>
      </Card.Body>
    </Card>
  );
}

export default ProductCard;
