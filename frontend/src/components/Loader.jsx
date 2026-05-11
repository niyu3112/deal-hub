import { Spinner } from "react-bootstrap";

function Loader({ text = "Loading..." }) {
  return (
    <div className="text-center py-5">
      <Spinner animation="border" />
      <p className="mt-3 text-muted">{text}</p>
    </div>
  );
}

export default Loader;
