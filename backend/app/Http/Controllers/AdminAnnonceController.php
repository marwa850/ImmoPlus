<?php

namespace App\Http\Controllers;

use App\Services\AnnonceService;
use Illuminate\Http\Request;

class AdminAnnonceController extends Controller
{
    public function __construct(private AnnonceService $annonces) {}

    public function index()
    {
        return response()->json($this->annonces->listeAdmin());
    }

    public function show($id)
    {
        return response()->json($this->annonces->detailAdmin($id));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'titre'            => 'required|string|max:150',
            'type_transaction' => 'required|in:vente,location',
            'prix'             => 'required|numeric|min:1',
            'statut'           => 'nullable|in:brouillon,disponible',
            'type_bien'        => 'required|in:appartement,villa,maison',
            'adresse'          => 'required|string|max:255',
            'ville'            => 'required|string|max:80',
            'superficie'       => 'required|numeric|min:1',
            'description'      => 'nullable|string',
            'images'           => 'nullable|array|max:15',
            'images.*'         => 'image|max:4096',
        ]);

        return response()->json($this->annonces->creer($data, $request), 201);
    }

    public function update(Request $request, $id)
    {
        $data = $request->validate([
            'titre'            => 'required|string|max:150',
            'type_transaction' => 'required|in:vente,location',
            'prix'             => 'required|numeric|min:1',
            'adresse'          => 'required|string|max:255',
            'ville'            => 'required|string|max:80',
            'superficie'       => 'required|numeric|min:1',
            'description'      => 'nullable|string',
        ]);

        return response()->json($this->annonces->modifier($id, $data, $request));
    }

    public function destroy($id)
    {
        $this->annonces->supprimer($id);

        return response()->json(['message' => 'Annonce supprimée']);
    }

    public function changerStatut(Request $request, $id)
    {
        $data = $request->validate([
            'statut' => 'required|in:brouillon,disponible,reservee,vendue,louee,archivee',
        ]);

        return response()->json($this->annonces->changerStatut($id, $data['statut']));
    }

    // ---------- Images ----------

    public function ajouterImages(Request $request, $id)
    {
        $request->validate([
            'images'   => 'required|array|max:15',
            'images.*' => 'image|max:4096',
        ]);

        return response()->json($this->annonces->ajouterImages($id, $request));
    }

    public function supprimerImage($id, $imageId)
    {
        return response()->json($this->annonces->supprimerImage($id, $imageId));
    }

    public function definirPrincipale($id, $imageId)
    {
        return response()->json($this->annonces->definirPrincipale($id, $imageId));
    }
}