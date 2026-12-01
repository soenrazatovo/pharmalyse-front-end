import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/authContext.jsx";

import Header from "./components/Header/Header.jsx";
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute.jsx';

import Home from "./pages/Home/Home.jsx";
import Authentication from "./pages/Authentication/Authentication.jsx";

import "./App.css";

function App() {
  return (
    <AuthProvider>

        <BrowserRouter>
            <Header />

            <Routes>
                <Route element={<ProtectedRoute />}>
                </Route>

                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Authentication />} />
                <Route path="/signup" element={<Authentication />} />
                <Route path="/forgot-password" element={<Authentication />} />

            </Routes>
        </BrowserRouter>
        
    </AuthProvider>
  );
}

export default App;
