import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Plus, Loader2, X } from 'lucide-react';

import { useAuth } from '../../context/AuthContext';

export default function ProduitsProducteur() {

  const { user } = useAuth();

  const [produits, setProduits] = useState([]);
  // côté producteur : on n'affiche que ses propres produits
  // côté producteur : on n'a pas besoin de la liste marché
  // const [marketProduits, setMarketProduits] = useState([]);



  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [viewMode] = useState("mes");

  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    nom: '',
    prix: '',
    quantite: '',
    description: '',
    imageFile: null,
    typeproduit_id: ''
  });

  const [editId, setEditId] = useState(null);

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = async () => {
    try {
      setLoading(true);

      const timeoutMs = 12000;

      const [prodResMes, typeRes] = await Promise.all([
        // 1) Tentative route “mes-produits”
        Promise.race([
          api.get('/v1/produits/mes-produits'),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Timeout mes-produits')), timeoutMs)
          )
        ]).catch((err) => {
          // si route non dispo côté backend, garder produits vides
          if (err?.response?.status === 404) {
            return { data: [] };
          }
          // si CORS/Network/500, on ne casse pas tout : garder produits vide
          console.log('LOAD mes-produits error (fallback):', err?.response?.data || err.message);
          return { data: [] };
        }),

        Promise.race([
          api.get('/v1/typeproduits'),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Timeout types')), timeoutMs)
          )
        ])
      ]);

      const dataMes = prodResMes?.data?.data ?? prodResMes?.data ?? [];
      setProduits(Array.isArray(dataMes) ? dataMes : []);

      const dataTypes = typeRes?.data?.data ?? typeRes?.data ?? [];
      setTypes(Array.isArray(dataTypes) ? dataTypes : []);

    } catch (err) {
      console.log('ERREUR LOAD :', err);
      alert(err?.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (!form.typeproduit_id) {
        alert("Choisir un type de produit");
        return;
      }

      const payload = new FormData();

      payload.append('nom', form.nom);
      payload.append('prix', String(Number(form.prix)));
      payload.append('quantite', String(Number(form.quantite)));
      payload.append('description', form.description ?? '');
      payload.append('typeproduit_id', form.typeproduit_id);

      if (form.imageFile) {
        payload.append('image', form.imageFile);
      }

      if (editId) {
        // PUT non supporté par la route actuelle, donc on utilise PATCH
        await api.post(`/v1/produits/${editId}`, payload);
      } else {
        await api.post('/v1/produits', payload);
      }


      setForm({
        nom: '',
        prix: '',
        quantite: '',
        description: '',
        imageFile: null,
        typeproduit_id: ''
      });

      setEditId(null);
      setShowForm(false);

      loadData();

    } catch (err) {
      console.log("ERREUR SUBMIT :", err.response?.data || err.message);
      alert(err.response?.data?.message || "Erreur lors de l'enregistrement");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Supprimer ce produit ?")) return;
    await api.delete(`/v1/produits/${id}`);
    loadData();
  };

  const list = produits;


  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-green-50">
        <Loader2 className="w-10 h-10 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

        <h2 className="text-2xl font-bold text-gray-800">
          {viewMode === "mes" ? "Mes Produits" : "Mes Produits"}
        </h2>

        <div className="flex gap-2 flex-wrap">

          <button
            onClick={() => setViewMode("mes")}
            className={`px-4 py-2 rounded-full 
              ${viewMode === "mes" ? "bg-green-600 text-white" : "bg-gray-200"}`}
          >
            Mes produits
          </button>



          <button
            onClick={() => setShowForm(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-full flex items-center gap-2"
          >
            <Plus size={18} />
            Ajouter
          </button>

        </div>
      </div>



      {/* FORM */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

          <form
            onSubmit={handleSubmit}
            className="bg-white w-full max-w-2xl p-6 rounded-2xl space-y-4"
          >

            <div className="flex justify-between">
              <h3 className="font-bold">Produit</h3>
              <button type="button" onClick={() => setShowForm(false)}>
                <X />
              </button>
            </div>

            <input required className="border p-2 w-full" placeholder="Nom"
              value={form.nom}
              onChange={(e) => setForm({ ...form, nom: e.target.value })}
            />

            <input required type="number" className="border p-2 w-full" placeholder="Prix"
              value={form.prix}
              onChange={(e) => setForm({ ...form, prix: e.target.value })}
            />

            <input required type="number" className="border p-2 w-full" placeholder="Quantité"
              value={form.quantite}
              onChange={(e) => setForm({ ...form, quantite: e.target.value })}
            />

            <select required className="border p-2 w-full"
              value={form.typeproduit_id}
              onChange={(e) => setForm({ ...form, typeproduit_id: e.target.value })}
            >
              <option value="">Type</option>
              {types.map(t => (
                <option key={t.id} value={t.id}>{t.nom}</option>
              ))}
            </select>

            <input
              type="file"
              accept="image/*"
              className="border p-2 w-full"
              onChange={(e) => setForm({ ...form, imageFile: e.target.files?.[0] || null })}
            />

            <textarea className="border p-2 w-full" placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />

            <button
              type="submit"
              className="w-full bg-green-600 text-white py-3 rounded-xl"
            >
              {editId ? 'Modifier' : 'Enregistrer'}
            </button>

          </form>
        </div>
      )}

      {/* LISTE */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {list.map(p => (
          <div key={p.id} className="bg-white p-4 rounded-2xl shadow">

            <h3 className="font-bold">{p.nom}</h3>
            <p className="text-green-600">{p.prix} FCFA</p>

            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditId(p.id);
                  setShowForm(true);
                  setForm({
                    nom: p.nom ?? '',
                    prix: p.prix ?? '',
                    quantite: p.quantite ?? '',
                    description: p.description ?? '',
                    imageFile: null,
                    typeproduit_id: p.typeproduit_id ?? ''
                  });
                }}
                className="w-full bg-amber-500 text-white py-2 rounded-xl"
              >
                Modifier
              </button>

              <button
                type="button"
                onClick={() => handleDelete(p.id)}
                className="w-full bg-red-500 text-white py-2 rounded-xl"
              >
                Supprimer
              </button>
            </div>

          </div>
        ))}


      </div>

    </div>
  );
}