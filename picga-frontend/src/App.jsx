import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import AdminDashboard from "./pages/AdminDashboard";
import AssociationDashboard from './pages/AssocaitionDashboard';
import LivreurDashboard from './pages/LivreurDashboard';
import BeneficiaireDashboard from './pages/BeneficiaireDashboard';
import { decodeJwtPayload } from './api/authToken';

const getTokenPayload = () => {
    return decodeJwtPayload();
};

function ProtectedRoute({ role, children }) {
    const payload = getTokenPayload();
    if (!payload) return <Navigate to="/" replace />;
    if (role && payload.role !== role) return <Navigate to="/" replace />;
    return children;
}

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/association-dashboard" element={<AssociationDashboard />} />
                <Route path="/" element={<Home />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/livreur" element={<ProtectedRoute role="LIVREUR"><LivreurDashboard /></ProtectedRoute>} />
                <Route path="/beneficiaire" element={<ProtectedRoute role="BENEFICIAIRE"><BeneficiaireDashboard /></ProtectedRoute>} />
            </Routes>
        </BrowserRouter>
    );
}
