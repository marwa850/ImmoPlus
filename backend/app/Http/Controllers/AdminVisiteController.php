<?php

namespace App\Http\Controllers;

use App\Services\VisiteService;
use Illuminate\Http\Request;

class AdminVisiteController extends Controller
{
    public function __construct(private VisiteService $visites) {}

    public function index()
    {
        return response()->json($this->visites->toutes());
    }

    public function aujourdhui()
    {
        return response()->json($this->visites->aujourdhui());
    }

    public function traiter(Request $request, $id)
    {
        $data = $request->validate([
            'statut'      => 'required|in:confirmee,refusee,annulee',
            'date_visite' => 'nullable|date|after:now', // reprogrammation
        ]);

        return response()->json(
            $this->visites->traiter($id, $data['statut'], $data['date_visite'] ?? null)
        );
    }
}