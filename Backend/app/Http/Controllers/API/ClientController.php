<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Client;
use Illuminate\Http\Request;

class ClientController extends Controller
{
    // LISTE
    public function index(Request $request)
    {
        try {
            $query = Client::with(['utilisateur']);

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

    // CREATE
    public function store(Request $request)
    {
        $request->validate([
            'utilisateur_id' => 'required|exists:utilisateurs,id',
            'adresse' => 'nullable|string|max:255'
        ]);

        $client = Client::create([
            'utilisateur_id' => $request->utilisateur_id,
            'adresse' => $request->adresse
        ]);

        return response()->json([
            'data' => $client->load('utilisateur')
        ], 201);
    }

    // SHOW
    public function show($id)
    {
        $client = Client::with(['utilisateur'])->find($id);

        if (!$client) {
            return response()->json([
                'message' => 'Client introuvable'
            ], 404);
        }

        return response()->json([
            'data' => $client
        ]);
    }

    // UPDATE
    public function update(Request $request, $id)
    {
        $client = Client::find($id);

        if (!$client) {
            return response()->json([
                'message' => 'Client introuvable'
            ], 404);
        }

        $request->validate([
            'utilisateur_id' => 'sometimes|required|exists:utilisateurs,id',
            'adresse' => 'nullable|string|max:255'
        ]);

        $client->update([
            'utilisateur_id' => $request->utilisateur_id ?? $client->utilisateur_id,
            'adresse' => $request->adresse ?? $client->adresse
        ]);

        return response()->json([
            'data' => $client->load('utilisateur')
        ]);
    }

    // DELETE
    public function destroy($id)
    {
        $client = Client::find($id);

        if (!$client) {
            return response()->json([
                'message' => 'Client introuvable'
            ], 404);
        }

        $client->delete();

        return response()->json([
            'message' => 'Supprimé avec succès'
        ]);
    }
}