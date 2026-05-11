import { useMemo, useState } from "react";
import { Alert, Col, Form, Row } from "react-bootstrap";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import ProductCard from "../components/ProductCard";
import useFetch from "../hooks/useFetch";

function ProductListPage() {
  const [search, setSearch] = useState("");
  const { data, loading, error } = useFetch("/products", []);
  const products = Array.isArray(data) ? data : data?.data || [];

  const filteredProducts = useMemo(
    () =>
      products.filter((product) =>
        product.title?.toLowerCase().includes(search.toLowerCase())
      ),
    [products, search]
  );

  if (loading) {
    return <Loader text="Loading products..." />;
  }

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="mb-1">Product Catalog</h2>
          <p className="text-muted mb-0">
            Explore direct purchases and auction-ready inventory.
          </p>
        </div>
        <Form.Control
          placeholder="Search products"
          style={{ maxWidth: 320 }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {filteredProducts.length === 0 ? (
        <EmptyState
          title="No products found"
          description="Try a different search term or add a product from your Add Product page."
        />
      ) : (
        <Row className="g-4">
          {filteredProducts.map((product) => (
            <Col md={6} lg={4} key={product._id}>
              <ProductCard product={product} />
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}

export default ProductListPage;
