import { NavLink } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <strong>Car Advisor</strong>
      <NavLink to="/" end>Browse Cars</NavLink>
      <NavLink to="/recommend">Recommend</NavLink>
    </nav>
  );
}

export default Navbar;
