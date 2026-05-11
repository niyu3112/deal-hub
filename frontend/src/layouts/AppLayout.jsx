import { Container, Nav, Navbar, Badge } from "react-bootstrap";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function AppLayout() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { items } = useCart();

  return (
    <div className="app-shell">
      <Navbar expand="lg" className="navbar-glass py-3">
        <Container>
          <Navbar.Brand as={Link} to="/" className="fw-bold fs-3 brand-title">
            DealHub
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="dealhub-nav" />
          <Navbar.Collapse id="dealhub-nav">
            <Nav className="ms-auto align-items-lg-center gap-lg-2 nav-pill-wrap">
              <Nav.Link as={NavLink} to="/">
                Home
              </Nav.Link>
              <Nav.Link as={NavLink} to="/products">
                Products
              </Nav.Link>
              <Nav.Link as={NavLink} to="/auctions">
                Auctions
              </Nav.Link>
              {isAuthenticated && (
                <Nav.Link as={NavLink} to="/add-product">
                  Add Product
                </Nav.Link>
              )}
              {isAuthenticated && (
                <Nav.Link as={NavLink} to="/cart">
                  Cart <Badge bg="dark">{items.length}</Badge>
                </Nav.Link>
              )}
              {isAuthenticated && <Nav.Link as={NavLink} to="/dashboard">Dashboard</Nav.Link>}
              {isAdmin && <Nav.Link as={NavLink} to="/admin">Admin</Nav.Link>}
              {isAuthenticated ? (
                <>
                  <span className="navbar-text text-muted small signed-pill">Signed in as {user.name}</span>
                  <Nav.Link onClick={logout}>Logout</Nav.Link>
                </>
              ) : (
                <>
                  <Nav.Link as={NavLink} to="/login">
                    Login
                  </Nav.Link>
                  <Nav.Link as={NavLink} to="/register">
                    Register
                  </Nav.Link>
                </>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      <main className="py-4">
        <Container>
          <Outlet />
        </Container>
      </main>
    </div>
  );
}

export default AppLayout;
