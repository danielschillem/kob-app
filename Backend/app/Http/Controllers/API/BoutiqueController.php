<?php

namespace App\Http\Controllers\API;


use App\Http\Controllers\Controller;
use App\Models\Boutique;
use Illuminate\Http\Request;
use App\Models\Producteur;

class BoutiqueController extends Controller
{
    public function index()
    {
        return response()->json(Boutique::all());
    }

    public function store(Request $request)
    {
        // 🔥 IMPORTANT : récupérer proprement les données
        $data = $request->all();

        $request->validate([
            'nom' => 'required|string|max:255',
            'code_unique' => 'required|string|max:255|unique:boutiques,code_unique',
            'ville' => 'nullable|string|max:255',
            'producteur_id' => 'required|integer|exists:producteurs,id',
        ]);

        // 🔥 Vérification manuelle (plus fiable)
        // Certains fronts peuvent envoyer producteur_id en string vide/undefined
        $producteur_id = $data['producteur_id'] ?? null;
        $producteur = $producteur_id ? Producteur::find($producteur_id) : null;



        if (!$producteur) {
            return response()->json(['message' => 'Producteur introuvable'], 404);
        }

        // Si le producteur a déjà une boutique, on ne doit pas le relier à une nouvelle.
        if ($producteur->boutique_id) {
            // si le front essaye de “re-créer” une boutique pour un producteur déjà lié,
            // on refuse au lieu d'écraser/dupliquer la relation.
            return response()->json([
                'message' => 'Ce producteur a déjà une boutique',
                'boutique_id' => $producteur->boutique_id,
            ], 409);
        }

        // Création boutique
        $boutique = Boutique::create([
            'nom' => $data['nom'],
            'code_unique' => $data['code_unique'],
            'ville' => $data['ville'] ?? null,
        ]);

        // 🔥 LIAISON
        $producteur->boutique_id = $boutique->id;
        $producteur->save();

        return response()->json($boutique->fresh(), 201);
    }

    public function show(Boutique $boutique)
    {
        return response()->json($boutique);
    }

    public function destroy(Boutique $boutique)
    {
        $boutique->delete();
        return response()->json(null, 204);
    }

    public function update(Request $request, $id)
    {
        $boutique = Boutique::findOrFail($id);

        $request->validate([
            'nom' => 'required|string|max:255',
        ]);

        $boutique->update([
            'nom' => $request->nom,
        ]);

        return response()->json($boutique);
    }
}