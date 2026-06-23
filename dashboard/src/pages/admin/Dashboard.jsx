import { useEffect, useState } from 'react';
import api from '../../api/axios';
import {
    Users,
    Package,
    ShoppingCart,
    TrendingUp,
    Loader2,
    Store,
    Megaphone
} from 'lucide-react';

import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

const COLORS = ['#16a34a', '#2563eb', '#d97706', '#dc2626', '#7c3aed', '#0891b2'];

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        setLoading(true); // important

        try {
            const [users, products, orders, producers, boutiques] = await Promise.all([
                api.get('/utilisateurs?all=true'),
                api.get('/v1/produits?all=true'),

                api.get('/commandes?all=true'),
                api.get('/producteurs?all=true'),
                api.get('/boutiques?all=true')
            ]);

            const getData = (res) =>
                Array.isArray(res.data)
                    ? res.data
                    : Array.isArray(res.data?.data)
                    ? res.data.data
                    : [];

            const allUsers = getData(users);
            const allProducts = getData(products);
            const allOrders = getData(orders);
            const allProducers = getData(producers);
            const allBoutiques = getData(boutiques);

            const totalRevenue = allOrders.reduce(
                (sum, o) => sum + parseFloat(o.total || 0),
                0
            );

            const statusData = Object.entries(
                allOrders.reduce((acc, o) => {
                    const s = o.statut || 'en_attente';
                    acc[s] = (acc[s] || 0) + 1;
                    return acc;
                }, {})
            ).map(([name, value]) => ({ name, value }));

            const rolesChart = Object.entries(
                allUsers.reduce((acc, u) => {
                    const r = u.role || 'client';
                    acc[r] = (acc[r] || 0) + 1;
                    return acc;
                }, {})
            ).map(([name, value]) => ({ name, value }));

            setStats({
                totalUsers: allUsers.length,
                totalProducts: allProducts.length,
                totalOrders: allOrders.length,
                totalRevenue,
                totalProducers: allProducers.length,
                totalBoutiques: allBoutiques.length, // ✅ CORRECTION IMPORTANTE
                statusData,
                rolesChart,
                recentOrders: allOrders.slice(-5).reverse(),
            });

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-green-600" />
            </div>
        );
    }

    if (!stats) {
        return (
            <p className="text-red-500 text-center mt-10">
                Erreur de chargement
            </p>
        );
    }

    const kpis = [
        { label: 'Utilisateurs', value: stats.totalUsers, icon: Users, color: 'bg-blue-500' },
        { label: 'Produits', value: stats.totalProducts, icon: Package, color: 'bg-green-500' },
        { label: 'Commandes', value: stats.totalOrders, icon: ShoppingCart, color: 'bg-orange-500' },
        { label: 'Producteurs', value: stats.totalProducers, icon: Store, color: 'bg-teal-500' },
        {
            label: 'Boutiques',
            value: stats.totalBoutiques, // ✅ FIX
            icon: Store, // ✅ plus logique que Megaphone
            color: 'bg-yellow-500'
        },
        {
            label: 'Revenus',
            value: stats.totalRevenue.toLocaleString('fr-FR') + ' F',
            icon: TrendingUp,
            color: 'bg-purple-500'
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-green-100 p-6 md:p-10 space-y-10">

            {/* HEADER */}
            <div className="bg-gradient-to-r from-green-700 via-emerald-600 to-teal-600 text-white p-8 rounded-3xl shadow-xl">
                <h1 className="text-3xl md:text-5xl font-bold">
                    Dashboard Admin
                </h1>
                <p className="text-white/80 mt-2">
                    Vue globale de votre plateforme agricole
                </p>
            </div>

            {/* KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">

                {kpis.map(({ label, value, icon: Icon, color }) => (
                    <div
                        key={label}
                        className="bg-white rounded-2xl shadow-md hover:shadow-xl transition p-5 flex items-center justify-between"
                    >
                        <div>
                            <p className="text-gray-500 text-sm">{label}</p>
                            <p className="text-xl font-bold">{value}</p>
                        </div>

                        <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center`}>
                            <Icon className="text-white w-5 h-5" />
                        </div>
                    </div>
                ))}
            </div>

            {/* GRAPHIQUES */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                <div className="bg-white rounded-2xl shadow p-6">
                    <h2 className="font-bold mb-4">Commandes par statut</h2>

                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={stats.statusData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="value" fill="#16a34a" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-2xl shadow p-6">
                    <h2 className="font-bold mb-4">Utilisateurs par rôle</h2>

                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie
                                data={stats.rolesChart}
                                dataKey="value"
                                nameKey="name"
                                outerRadius={90}
                            >
                                {stats.rolesChart.map((_, i) => (
                                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* TABLE */}
            <div className="bg-white rounded-2xl shadow p-6">
                <h2 className="font-bold mb-4">Commandes récentes</h2>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm">

                        <thead className="text-left border-b bg-gray-100">
                            <tr>
                                <th className="py-3">ID</th>
                                <th>Client</th>
                                <th>Produit</th>
                                <th>Qté</th>
                                <th>Total</th>
                                <th>Statut</th>
                            </tr>
                        </thead>

                        <tbody>
                            {stats.recentOrders.map(o => (
                                <tr key={o.id} className="border-b hover:bg-gray-50">
                                    <td className="py-3 font-semibold">#{o.id}</td>
                                    <td>{o.client?.utilisateur?.nom || 'N/A'}</td>
                                    <td>{o.produit?.nom || 'N/A'}</td>
                                    <td>{o.quantite}</td>
                                    <td className="text-green-600 font-bold">
                                        {parseFloat(o.total || 0).toLocaleString('fr-FR')} F
                                    </td>
                                    <td>{o.statut || 'en_attente'}</td>
                                </tr>
                            ))}

                            {stats.recentOrders.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="text-center py-5 text-gray-400">
                                        Aucune commande
                                    </td>
                                </tr>
                            )}
                        </tbody>

                    </table>
                </div>
            </div>

        </div>
    );
}