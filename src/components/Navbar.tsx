import { ModeToggle } from "@/components/mode-toggle";
import { Trello } from "lucide-react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="flex justify-between items-center mb-4">
      <Link to={"/"}>
        <div className="flex gap-2 items-center">
          <Trello />
          <h1 className="font-extrabold text-2xl">Trello</h1>
        </div>
      </Link>
      <ModeToggle />
    </nav>
  );
};

export default Navbar;
