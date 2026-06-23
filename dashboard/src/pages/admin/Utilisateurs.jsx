import { useEffect, useMemo, useState } from 'react';
import api from '../../api/axios';
import { Search, Trash2, Loader2, Plus, X, Pencil } from 'lucide-react';

export default function Utilisateurs() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);

  const [form, setForm] = useState({
    nom: '',
    email: '',
    telephone: '',
    mot_de_passe: '',
    role: 'client',
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/utilisateurs?all=true');
      setUsers(res.data?.data || []);
    } catch (err) {
      setError('Erreur chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cet utilisateur ?')) return;
    await api.delete(`/utilisateurs/${id}`);
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const openCreate = () => {
    setEditUser(null);
    setForm({ nom: '', email: '', telephone: '', mot_de_passe: '', role: 'client' });
    setShowModal(true);
  };

  const openEdit = (u) => {
    setEditUser(u);
    setForm({ ...u, mot_de_passe: '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editUser) {
        await api.put(`/utilisateurs/${editUser.id}`, form);
        
      } else {
        await api.post('/utilisateurs', form);
      }

      setShowModal(false);
      loadUsers();
    } catch {
      setError('Erreur sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const filtered = useMemo(() => {
    return users.filter((u) =>
      u.nom?.toLowerCase().includes(search.toLowerCase())
    );
  }, [users, search]);

  const roleBadge = (role) => {
    const styles = {
      admin: 'bg-purple-100 text-purple-700',
      producteur: 'bg-green-100 text-green-700',
      client: 'bg-blue-100 text-blue-700',
    };
    return styles[role] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-green-600 w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen space-y-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">
          Utilisateurs ({users.length})
        </h1>

        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg shadow"
        >
          <Plus size={16} /> Ajouter
        </button>
      </div>

      {/* SEARCH */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
        <input
          type="text"
          placeholder="Rechercher..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 pr-4 py-2 w-full border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
        />
      </div>

      {/* TABLE */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="p-3 text-left">ID</th>
              <th className="p-3 text-left">Nom</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Rôle</th>
              <th className="p-3"></th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-t hover:bg-gray-50 transition">
                <td className="p-3">{u.id}</td>
                <td className="p-3 font-medium">{u.nom}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded-full text-xs ${roleBadge(u.role)}`}>
                    {u.role}
                  </span>
                </td>
                <td className="p-3 flex gap-3">
                  <button onClick={() => openEdit(u)} className="text-blue-600 hover:scale-110">
                    <Pencil size={18} />
                  </button>
                  <button onClick={() => handleDelete(u.id)} className="text-red-600 hover:scale-110">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md relative">

            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-black"
            >
              <X />
            </button>

            <h3 className="text-lg font-bold mb-4">
              {editUser ? 'Modifier utilisateur' : 'Créer utilisateur'}
            </h3>

            {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

            <form onSubmit={handleSubmit} className="space-y-3">

              <input
                className="w-full border p-2 rounded focus:ring-2 focus:ring-green-500"
                placeholder="Nom"
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
              />

              <input
                className="w-full border p-2 rounded"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />

              <input
                className="w-full border p-2 rounded"
                placeholder="Téléphone"
                value={form.telephone}
                onChange={(e) => setForm({ ...form, telephone: e.target.value })}
              />

              <input
                type="password"
                className="w-full border p-2 rounded"
                placeholder="Mot de passe"
                value={form.mot_de_passe}
                onChange={(e) => setForm({ ...form, mot_de_passe: e.target.value })}
              />

              <select
                className="w-full border p-2 rounded"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="client">Client</option>
                <option value="producteur">Producteur</option>
                <option value="admin">Admin</option>
              </select>

              <button
                type="submit"
                className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg"
              >
                {saving ? 'Chargement...' : 'Valider'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}