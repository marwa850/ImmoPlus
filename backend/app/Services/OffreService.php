<?php

namespace App\Services;

use App\Exceptions\RegleMetierException;
use App\Models\Annonce;
use App\Models\Offre;
use App\Models\User;

class OffreService
{
    // Offres d'un client (R7)
    public function duClient(User $client)
    {
        return Offre::with('annonce.bien')
            ->where('utilisateur_id', $client->id)
            ->orderBy('date_offre', 'desc')
            ->get();
    }

    // Envoi d'une offre (F16) avec les règles R1 et R3
    public function envoyer(User $client, array $data): Offre
    {
        $annonce = Annonce::findOrFail($data['annonce_id']);

        // R1 : l'annonce doit être disponible
        if ($annonce->statut !== 'disponible') {
            throw new RegleMetierException("Cette annonce n'est plus disponible");
        }

        // R3 : pas deux offres identiques sur le même bien
        $doublon = Offre::where('utilisateur_id', $client->id)
            ->where('annonce_id', $annonce->id)
            ->where('montant', $data['montant'])
            ->whereIn('statut', ['en_attente', 'acceptee'])
            ->exists();

        if ($doublon) {
            throw new RegleMetierException('Vous avez déjà envoyé cette offre');
        }

        $offre = Offre::create([
            'utilisateur_id' => $client->id,
            'annonce_id'     => $annonce->id,
            'montant'        => $data['montant'],
            'message'        => $data['message'] ?? null,
            'date_offre'     => now(),
            'statut'         => 'en_attente',
        ]);

        // F24 : l'admin est notifié
        Notifier::aLAdmin(
            $client->prenom . ' ' . $client->nom . ' propose ' . number_format($data['montant'], 0, ',', ' ') . ' MAD pour « ' . $annonce->titre . ' »',
            'offre'
        );

        return $offre;
    }

    // ---------- Côté administrateur ----------

    public function toutes()
    {
        return Offre::with(['utilisateur', 'annonce.bien'])->orderBy('date_offre', 'desc')->get();
    }

    // Accepter ou refuser une offre (F21) avec la règle R5
    public function traiter($id, string $statut): Offre
    {
        $offre = Offre::with('annonce')->findOrFail($id);

        if ($offre->statut !== 'en_attente') {
            throw new RegleMetierException('Cette offre a déjà été traitée');
        }

        $offre->update(['statut' => $statut]);

        // R5 : offre acceptée → l'annonce passe à « réservée »
        if ($statut === 'acceptee') {
            $offre->annonce->update(['statut' => 'reservee']);
        }

        // F23 : le client est notifié dans les deux cas
        Notifier::vers(
            $offre->utilisateur_id,
            'Votre offre pour « ' . $offre->annonce->titre . ' » a été ' . ($statut === 'acceptee' ? 'acceptée' : 'refusée'),
            'offre'
        );

        return $offre->load(['utilisateur', 'annonce.bien']);
    }
}