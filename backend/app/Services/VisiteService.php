<?php

namespace App\Services;

use App\Exceptions\RegleMetierException;
use App\Models\Annonce;
use App\Models\User;
use App\Models\Visite;

class VisiteService
{
    // Visites d'un client (R7)
    public function duClient(User $client)
    {
        return Visite::with('annonce.bien')
            ->where('utilisateur_id', $client->id)
            ->orderBy('date_visite', 'desc')
            ->get();
    }

    // Demande de visite (F15) avec les règles R1 et R3
    public function demander(User $client, array $data): Visite
    {
        $annonce = Annonce::findOrFail($data['annonce_id']);

        // R1 : l'annonce doit être disponible
        if ($annonce->statut !== 'disponible') {
            throw new RegleMetierException("Cette annonce n'est plus disponible");
        }

        // R3 : pas deux visites le même jour sur le même bien
        $jour = date('Y-m-d', strtotime($data['date_visite']));
        $doublon = Visite::where('utilisateur_id', $client->id)
            ->where('annonce_id', $annonce->id)
            ->whereDate('date_visite', $jour)
            ->whereNotIn('statut', ['refusee', 'annulee'])
            ->exists();

        if ($doublon) {
            throw new RegleMetierException('Vous avez déjà une visite ce jour-là pour ce bien');
        }

        $visite = Visite::create([
            'utilisateur_id' => $client->id,
            'annonce_id'     => $annonce->id,
            'date_visite'    => $data['date_visite'],
            'commentaire'    => $data['commentaire'] ?? null,
            'statut'         => 'en_attente',
        ]);

        // F24 : l'admin est notifié
        Notifier::aLAdmin(
            $client->prenom . ' ' . $client->nom . ' demande une visite pour « ' . $annonce->titre . ' »',
            'visite'
        );

        return $visite;
    }

    // Le client annule sa propre visite
    public function annuler(User $client, $id): Visite
    {
        $visite = Visite::where('utilisateur_id', $client->id)->findOrFail($id);
        $visite->update(['statut' => 'annulee']);

        return $visite;
    }

    // ---------- Côté administrateur ----------

    public function toutes()
    {
        return Visite::with(['utilisateur', 'annonce.bien'])->orderBy('date_visite', 'desc')->get();
    }

    // Visites prévues aujourd'hui (F25)
    public function aujourdhui()
    {
        return Visite::with(['utilisateur', 'annonce.bien'])
            ->whereDate('date_visite', today())
            ->whereIn('statut', ['en_attente', 'confirmee'])
            ->orderBy('date_visite')
            ->get();
    }

    // Confirmer, refuser, annuler ou reprogrammer (F20) puis notifier le client (F23)
    public function traiter($id, string $statut, ?string $nouvelleDate): Visite
    {
        $visite = Visite::with('annonce')->findOrFail($id);
        $visite->statut = $statut;

        if ($nouvelleDate) {
            $visite->date_visite = $nouvelleDate;
        }
        $visite->save();

        $libelles = ['confirmee' => 'confirmée', 'refusee' => 'refusée', 'annulee' => 'annulée'];
        Notifier::vers(
            $visite->utilisateur_id,
            'Votre visite pour « ' . $visite->annonce->titre . ' » est ' . $libelles[$statut],
            'visite'
        );

        return $visite->load(['utilisateur', 'annonce.bien']);
    }
}