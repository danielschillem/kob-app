<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Produit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;

class ProduitController extends Controller
{
    private function authorizeProduitForCurrentUser(Produit $produit): void
    {
        $user = auth('sanctum')->user();

        if (!$user || !$user->producteur) {
            abort(403, 'Utilisateur non producteur ou non authentifié');
        }

        if ((int) $produit->producteur_id !== (int) $user->producteur->id) {
            abort(403, 'Action non autorisée');
        }
    }

    public function index(Request $request)
    {
        $query = Produit::with('producteur.utilisateur', 'producteur.boutique', 'typeproduit');

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('nom', 'like', "%{$s}%")
                  ->orWhere('description', 'like', "%{$s}%");
            });
        }

        $query->orderBy(
            $request->input('sort', 'created_at'),
            $request->input('order', 'desc')
        );

        return response()->json($query->paginate(15));
    }

    public function store(Request $request)
    {
        $request->validate([
            'typeproduit_id' => 'required|exists:typeproduits,id',
            'nom' => 'required|string|max:255',
            'description' => 'nullable|string',
            'image' => 'nullable|image|max:2048',
            'quantite' => 'required|integer|min:0',
            'prix' => 'required|numeric|min:0'
        ]);

        $user = auth('sanctum')->user();

        if (!$user || !$user->producteur) {
            return response()->json([
                'message' => 'Utilisateur non producteur ou non authentifié'
            ], 403);
        }


        $data = $request->except('image');
        $data['producteur_id'] = $user->producteur->id;

        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('produits', 'public');
        }

        $produit = Produit::create($data);

        return response()->json(
            $produit->load('producteur.boutique', 'typeproduit'),
            201
        );
    }

    public function update(Request $request, $id)
    {
        $produit = Produit::with('producteur')->findOrFail($id);
        $this->authorizeProduitForCurrentUser($produit);


        $request->validate([
            'typeproduit_id' => 'required|exists:typeproduits,id',
            'nom' => 'required|string|max:255',
            'description' => 'nullable|string',
            'image' => 'nullable|image|max:2048',
            'quantite' => 'required|integer|min:0',
            'prix' => 'required|numeric|min:0'
        ]);

        $data = $request->except('image');
        unset($data['producteur_id'], $data['boutique_id']);

        if ($request->hasFile('image')) {
            if ($produit->image) {
                Storage::disk('public')->delete($produit->image);
            }
            $data['image'] = $request->file('image')->store('produits', 'public');
        }

        $produit->update($data);

        return response()->json(
            $produit->fresh()->load('producteur.boutique', 'typeproduit')
        );
    }

    public function destroy($id)
    {
        $produit = Produit::with('producteur')->findOrFail($id);
        $this->authorizeProduitForCurrentUser($produit);


        if ($produit->image) {
            Storage::disk('public')->delete($produit->image);
        }

        $produit->delete();

        return response()->json(['message' => 'Produit supprimé']);
    }

    public function mesProduits()
    {
        $user = auth('sanctum')->user();

        if (!$user || !$user->producteur) {
            return response()->json([
                'message' => 'Utilisateur non producteur'
            ], 403);
        }

        return response()->json(
            Produit::with('typeproduit')
                ->where('producteur_id', $user->producteur->id)
                ->latest()
                ->get()
        );
    }


    public function marche()
    {
        $query = Produit::with('producteur.utilisateur', 'typeproduit');

        $user = auth('sanctum')->user();
        if ($user && $user->producteur) {
            $query->where('producteur_id', '!=', $user->producteur->id);
        }

        return response()->json($query->latest()->get());
    }





    public function show($id)
    {
        $produit = Produit::with('producteur.utilisateur', 'producteur.boutique', 'typeproduit')
            ->find($id);

        if (!$produit) {
            return response()->json([
                'message' => 'Produit non trouvé'
            ], 404);
        }

        return response()->json($produit);
    }
}