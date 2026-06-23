<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Utilisateur;
use App\Models\Boutique;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UtilisateurController extends Controller
{
    public function index(Request $request)
    {
        try {
            $query = Utilisateur::with(['client', 'producteur.boutique']);

            if ($request->has('all')) {
                return response()->json([
                    'data' => $query->get()
                ]);
            }

            return response()->json([
                'data' => $query->paginate($request->input('per_page', 15))
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur serveur',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function store(Request $request)
{
    $request->validate([
        'nom' => 'required|string|max:255',
        'email' => 'required|string|email|max:255|unique:utilisateurs',
        'telephone' => 'nullable|string|max:255',
        'mot_de_passe' => 'required|string|min:8',
        'role' => 'required|string|in:client,producteur,admin',
    ]);

    $utilisateur = Utilisateur::create([
        'nom' => $request->nom,
        'email' => $request->email,
        'telephone' => $request->telephone,
        'mot_de_passe' => Hash::make($request->mot_de_passe),
        'role' => $request->role,
    ]);

    return response()->json([
        'data' => $utilisateur
    ], 201);
}

    public function show($id)
    {
        $utilisateur = Utilisateur::with(['client', 'producteur.boutique'])->find($id);

        if (!$utilisateur) {
            return response()->json(['message' => 'Utilisateur introuvable'], 404);
        }

        return response()->json([
            'data' => $utilisateur
        ]);
    }

    public function update(Request $request, $id)
    {
        $utilisateur = Utilisateur::find($id);

        if (!$utilisateur) {
            return response()->json(['message' => 'Utilisateur introuvable'], 404);
        }

        $request->validate([
            'nom' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|string|email|max:255|unique:utilisateurs,email,' . $id,
            'telephone' => 'nullable|string|max:255',
            'mot_de_passe' => 'sometimes|required|string|min:8',
            'role' => 'sometimes|required|string|in:client,producteur,admin'
        ]);

        $data = $request->only('nom', 'email', 'telephone', 'role');

        if ($request->has('mot_de_passe')) {
            $data['mot_de_passe'] = Hash::make($request->mot_de_passe);
        }

        $utilisateur->update($data);

        return response()->json([
            'data' => $utilisateur
        ]);
    }

    public function destroy($id)
    {
        $utilisateur = Utilisateur::find($id);

        if (!$utilisateur) {
            return response()->json(['message' => 'Utilisateur introuvable'], 404);
        }

        $utilisateur->delete();

        return response()->json([
            'message' => 'Supprimé'
        ]);
    }
}