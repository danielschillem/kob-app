import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import Login from './pages/admin/Login';
import Register from './pages/admin/Register';
import Dashboard from './pages/admin/Dashboard';
import Produits from './pages/admin/Produits';
import Commandes from './pages/admin/Commandes';
import Conseils from './pages/admin/Conseils';
import Annonces from './pages/admin/Annonces';
import Notifications from './pages/admin/Notifications';
import Utilisateurs from './pages/admin/Utilisateurs';
import TypeProduits from './pages/admin/TypeProduits';
import Boutiques from "./pages/admin/Boutiques";

import DashboardProducteur from './pages/producteur/DashboardProducteur';
import ProduitsProducteur from './pages/producteur/ProduitsProducteur';
import ConseilsProducteur from './pages/producteur/ConseilsProducteur';
import CommandesProducteur from './pages/producteur/CommandesProducteur';
import NotificationsProducteur from './pages/producteur/NotificationsProducteur';

import Conversation from './pages/Conversation';

import PublicHome from './pages/public/PublicHome';
import MarchePublic from './pages/public/MarchePublic';
import Contact from './pages/public/Contact';
import APropos from './pages/public/APropos';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* PUBLIC */}
          <Route path="/" element={<PublicHome />} />
          <Route path="/marcher" element={<MarchePublic />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/apropos" element={<APropos />} />

          {/* AUTH */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* ADMIN */}
          <Route path="/admin" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="produits" element={<Produits />} />
            <Route path="commandes" element={<Commandes />} />
            <Route path="conseils" element={<Conseils />} />
            <Route path="annonces" element={<Annonces />} />
            <Route path="typeproduits" element={<TypeProduits />} />
            <Route path="utilisateurs" element={<Utilisateurs />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="boutiques" element={<Boutiques />} />
          </Route>

          {/* PRODUCTEUR */}
          <Route path="/producteur">
            <Route path="dashboard" element={<DashboardProducteur />} />
            <Route path="produits" element={<ProduitsProducteur />} />
            <Route path="commandes" element={<CommandesProducteur />} />
            <Route path="conseils" element={<ConseilsProducteur />} />
            <Route path="notifications" element={<NotificationsProducteur />} />
            <Route path="dashboard-producteur" element={<DashboardProducteur />} />
          </Route>

          {/* CONVERSATION */}
          <Route path="/conversation/:id" element={<Conversation />} />

          {/* 404 */}
          <Route path="*" element={
            <div className="flex items-center justify-center h-screen">
              <p className="text-gray-500 text-lg">Page introuvable (404)</p>
            </div>
          } />


        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}