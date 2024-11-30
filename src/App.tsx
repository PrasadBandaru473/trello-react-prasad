import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Boards from "./components/Boards";
import SingleBoard from "./components/SingleBoard";
import { Separator } from "./components/ui/separator";
function App() {
  return (
    <>
      <section className="bg-background min-h-dvh px-2 md:mx-auto md:px-10 lg:flex justify-center my-6">
        <div>
          <Navbar />
          <Separator className="bg-border" />
          <Routes>
            <Route path="/" element={<Navigate to="/Boards" />} />
            <Route path="/Boards" element={<Boards />} />
            <Route path="/Boards/:boardId" element={<SingleBoard />} />
          </Routes>
        </div>
      </section>
    </>
  );
}

export default App;
