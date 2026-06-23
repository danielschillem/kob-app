<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Producteur;
use Illuminate\Http\Request;

class ProducteurController extends Controller
{
    // LISTE
public function index()
{
    $producteurs = Producteur::with('utilisateur', 'boutique')->get();

    return response()->json([
        'data' => $producteurs
    ]);
}

    // CREATE
    public function store(Request $request)
    {
        $request->validate([
            'utilisateur_id' => 'required|exists:utilisateurs,id',
            'type_culture' => 'nullable|string|max:255',
            'localisation' => 'nullable|string|max:255',
            'boutique_id' => 'nullable|exists:boutiques,id'
        ]);

        $producteur = Producteur::create([
            'utilisateur_id' => $request->utilisateur_id,
            'type_culture' => $request->type_culture,
            'localisation' => $request->localisation,
            'boutique_id' => $request->boutique_id
        ]);

        return response()->json([
            'data' => $producteur->load(['utilisateur', 'boutique'])
        ], 201);
    }

    // SHOW
    public function show($id)
    {
        $producteur = Producteur::with(['utilisateur', 'boutique'])->find($id);

        if (!$producteur) {
            return response()->json([
                'message' => 'Producteur introuvable'
            ], 404);
        }

        return response()->json([
            'data' => $producteur
        ]);
    }

    // UPDATE
    public function update(Request $request, $id)
    {
        $producteur = Producteur::find($id);

        if (!$producteur) {
            return response()->json([
                'message' => 'Producteur introuvable'
            ], 404);
        }

        $request->validate([
            'utilisateur_id' => 'sometimes|required|exists:utilisateurs,id',
            'type_culture' => 'nullable|string|max:255',
            'localisation' => 'nullable|string|max:255',
            'boutique_id' => 'nullable|exists:boutiques,id'
        ]);

        $producteur->update([
            'utilisateur_id' => $request->utilisateur_id ?? $producteur->utilisateur_id,
            'type_culture' => $request->type_culture ?? $producteur->type_culture,
            'localisation' => $request->localisation ?? $producteur->localisation,
            'boutique_id' => $request->boutique_id ?? $producteur->boutique_id
        ]);

        return response()->json([
            'data' => $producteur->load(['utilisateur', 'boutique'])
        ]);
    }

    // DELETE
    public function destroy($id)
    {
        $producteur = Producteur::find($id);

        if (!$producteur) {
            return response()->json([
                'message' => 'Producteur introuvable'
            ], 404);
        }

        $producteur->delete();

        return response()->json([
            'message' => 'Supprimé avec succès'
        ]);
    }
    public function sansBoutique()
{
    return response()->json([
        'data' => Producteur::with('utilisateur')
            ->whereNull('boutique_id')
            ->get()
    ]);
}
}