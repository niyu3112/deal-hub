import { useState } from "react";
import { Alert, Button, Card, Col, Form, Row } from "react-bootstrap";
import { toast } from "react-toastify";
import axiosInstance from "../api/axiosInstance";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import useFetch from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/currency";

function AuctionPage() {
  const { data: auctions = [], loading, error, setData } = useFetch("/auctions", []);
  const { isAuthenticated } = useAuth();
  const [bidAmounts, setBidAmounts] = useState({});
  const [submittingId, setSubmittingId] = useState("");

  const handleBid = async (auction) => {
    try {
      setSubmittingId(auction.product._id);
      const amount = Number(bidAmounts[auction.product._id]);
      const response = await axiosInstance.post(`/auctions/${auction.product._id}/bid`, { amount });
      setData((current) =>
        current.map((item) => (item.product._id === auction.product._id ? response.data.data : item))
      );
      toast.success("Bid placed successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to place bid");
    } finally {
      setSubmittingId("");
    }
  };

  if (loading) {
    return <Loader text="Loading auctions..." />;
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  if (auctions.length === 0) {
    return (
      <EmptyState
        title="No live auctions"
        description="Create auction products from the admin dashboard to get started."
      />
    );
  }

  return (
    <div>
      <div className="mb-4">
        <h2 className="mb-1">Live Auctions</h2>
        <p className="text-muted mb-0">
          Follow the current highest bids and place your offer before time runs out.
        </p>
      </div>
      <Row className="g-4">
        {auctions.map((auction) => (
          <Col lg={6} key={auction._id}>
            <Card className="border-0 shadow-sm rounded-4 h-100">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h4>{auction.product.title}</h4>
                    <p className="text-muted mb-0">{auction.product.description}</p>
                  </div>
                  <span
                    className={`badge ${auction.status === "active" ? "text-bg-warning" : "text-bg-secondary"}`}
                  >
                    {auction.status}
                  </span>
                </div>
                <p className="mb-2">
                  Current highest bid:{" "}
                  <strong>{formatCurrency(auction.highestBid?.amount || auction.startPrice)}</strong>
                </p>
                <p className="text-muted small">Ends at: {new Date(auction.endsAt).toLocaleString()}</p>
                <div className="bid-history rounded-4 p-3 mb-3">
                  <h6>Recent bids</h6>
                  {auction.bids.length === 0 ? (
                    <p className="text-muted small mb-0">No bids yet.</p>
                  ) : (
                    <ul className="list-unstyled mb-0">
                      {auction.bids.slice(-3).reverse().map((bid, index) => (
                        <li key={`${bid.user?._id || "user"}-${index}`} className="small py-1">
                          {bid.user?.name || "Bidder"} bid {formatCurrency(bid.amount)}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                {isAuthenticated ? (
                  <div className="d-flex gap-2">
                    <Form.Control
                      type="number"
                      min={auction.highestBid?.amount + 1 || auction.startPrice + 1}
                      placeholder="Enter bid amount"
                      value={bidAmounts[auction.product._id] || ""}
                      onChange={(e) =>
                        setBidAmounts((current) => ({
                          ...current,
                          [auction.product._id]: e.target.value,
                        }))
                      }
                    />
                    <Button
                      variant="warning"
                      disabled={submittingId === auction.product._id}
                      onClick={() => handleBid(auction)}
                    >
                      {submittingId === auction.product._id ? "Submitting..." : "Place Bid"}
                    </Button>
                  </div>
                ) : (
                  <Alert variant="info" className="mb-0">
                    Login to place a bid.
                  </Alert>
                )}
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
}

export default AuctionPage;
