import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Reports from "./pages/Reports";
import CreateReport from "./pages/createReport";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/create" element={<CreateReport />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
