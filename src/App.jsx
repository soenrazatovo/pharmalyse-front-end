import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";

import Header from "./components/Header/Header.jsx";
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute.jsx';

import Home from "./pages/Home/Home.jsx";
import Authentication from "./pages/Authentication/Authentication.jsx";
import PageNotFound from "./pages/PageNotFound/PageNotFound.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import "./App.css";

function AppContent() {
  const location = useLocation();
  const showHeader = ["/", "/login", "/signup"].includes(location.pathname);

  return (
    <>
      {showHeader && <Header />}

      <Routes>
        <Route element={<ProtectedRoute />}>
            <Route path="/forgot-password" element={<Authentication />} />
        </Route>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Authentication type="login" />} />
        <Route path="/signup" element={<Authentication type="signup" />} />
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
