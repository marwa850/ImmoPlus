<?php

namespace App\Services;

use App\Models\Annonce;
use App\Models\Bien;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnnonceService
{
    private array $relations = ['bien.images', 'bien.appartement', 'bien.villa', 'bien.maison'];

    // ---------- Consultation publique ----------

    // Liste avec recherche, filtres, tri et pagination (F9 à F12)
    public function liste(array $f)
    {
        // Le public ne voit ni les brouillons ni les annonces archivées
        $query = Annonce::with($this->relations)->whereNotIn('statut', ['brouillon', 'archivee']);

        // Recherche par titre, ville ou adresse (F10)
        if (!empty($f['search'])) {
            $mot = $f['search'];
            $query->where(function ($q) use ($mot) {
                $q->where('titre', 'like', "%$mot%")
                  ->orWhereHas('bien', fn ($b) => $b->where('ville', 'like', "%$mot%")
                                                    ->orWhere('adresse', 'like', "%$mot%"));
            });
        }

        // Filtres (F11)
        if (!empty($f['ville'])) {
            $query->whereHas('bien', fn ($b) => $b->where('ville', $f['ville']));
        }
        if (!empty($f['type_bien'])) {
            $query->whereHas('bien', fn ($b) => $b->where('type_bien', $f['type_bien']));
        }
        if (!empty($f['type_transaction'])) {
            $query->where('type_transaction', $f['type_transaction']);
        }
        if (!empty($f['statut'])) {
            $query->where('statut', $f['statut']);
        }
        if (!empty($f['prix_min'])) {
            $query->where('prix', '>=', $f['prix_min']);
        }
        if (!empty($f['prix_max'])) {
            $query->where('prix', '<=', $f['prix_max']);
        }

        // Tri par prix ou par date (F12)
        $colonne = ($f['tri'] ?? 'date') === 'prix' ? 'prix' : 'created_at';
        $ordre = ($f['ordre'] ?? 'desc') === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($colonne, $ordre)->paginate(9);
    }

    // Détail public (F13)
    public function detail($id)
    {
        return Annonce::with($this->relations)
            ->whereNotIn('statut', ['brouillon', 'archivee'])
            ->findOrFail($id);
    }

    // ---------- Gestion administrateur ----------

    public function listeAdmin()
    {
        return Annonce::with($this->relations)->orderBy('created_at', 'desc')->paginate(10);
    }

    public function detailAdmin($id)
    {
        return Annonce::with($this->relations)->findOrFail($id);
    }

    // Création d'une annonce : bien + détails + image + annonce (F5)
    public function creer(array $data, Request $request): Annonce
    {
        // Transaction : si une étape échoue, rien n'est enregistré
        $annonce = DB::transaction(function () use ($data, $request) {
            $bien = Bien::create([
                'type_bien'   => $data['type_bien'],
                'adresse'     => $data['adresse'],
                'ville'       => $data['ville'],
                'superficie'  => $data['superficie'],
                'description' => $data['description'] ?? null,
            ]);

            // Détails dans la table du type : appartement(), villa() ou maison()
            $bien->{$data['type_bien']}()->create($this->details($request, $data['type_bien']));

            if ($request->hasFile('image')) {
                $chemin = $request->file('image')->store('biens', 'public');
                $bien->images()->create(['chemin_image' => $chemin, 'principale' => true]);
            }

            return Annonce::create([
                'bien_id'          => $bien->id,
                'titre'            => $data['titre'],
                'type_transaction' => $data['type_transaction'],
                'prix'             => $data['prix'],
                'statut'           => $data['statut'] ?? 'disponible',
            ]);
        });

        return $annonce->load($this->relations);
    }

    // Modification (F6) : le type de bien ne change pas
    public function modifier($id, array $data, Request $request): Annonce
    {
        $annonce = Annonce::with('bien')->findOrFail($id);

        DB::transaction(function () use ($annonce, $data, $request) {
            $annonce->update([
                'titre'            => $data['titre'],
                'type_transaction' => $data['type_transaction'],
                'prix'             => $data['prix'],
            ]);

            $bien = $annonce->bien;
            $bien->update([
                'adresse'     => $data['adresse'],
                'ville'       => $data['ville'],
                'superficie'  => $data['superficie'],
                'description' => $data['description'] ?? null,
            ]);

            $bien->{$bien->type_bien}()->update($this->details($request, $bien->type_bien));
        });

        return $annonce->fresh($this->relations);
    }

    // Suppression (F7) : visites, offres, favoris, détails et images partent en cascade
    public function supprimer($id): void
    {
        $annonce = Annonce::findOrFail($id);
        $bien = $annonce->bien;

        DB::transaction(function () use ($annonce, $bien) {
            $annonce->delete();
            $bien->delete();
        });
    }

    // Changement de statut (F8)
    public function changerStatut($id, string $statut): Annonce
    {
        $annonce = Annonce::findOrFail($id);
        $annonce->update(['statut' => $statut]);

        return $annonce;
    }

    // Champs spécifiques à chaque type de bien
    private function details(Request $request, string $type): array
    {
        $commun = [
            'chambres'       => $request->input('chambres', 0),
            'salles_de_bain' => $request->input('salles_de_bain', 0),
        ];

        if ($type === 'appartement') {
            return $commun + [
                'etage'     => $request->input('etage'),
                'ascenseur' => $request->boolean('ascenseur'),
                'balcon'    => $request->boolean('balcon'),
            ];
        }

        if ($type === 'villa') {
            return $commun + [
                'nombre_etages' => $request->input('nombre_etages', 1),
                'piscine'       => $request->boolean('piscine'),
                'jardin'        => $request->boolean('jardin'),
                'garage'        => $request->boolean('garage'),
            ];
        }

        return $commun + [
            'nombre_etages' => $request->input('nombre_etages', 1),
            'jardin'        => $request->boolean('jardin'),
            'garage'        => $request->boolean('garage'),
        ];
    }
}