<?php

namespace App\Http\Controllers;

use App\Services\OffreService;
use Illuminate\Http\Request;

class AdminOffreController extends Controller
{
    public function __construct(private OffreService $offres) {}

    public function index()
    {
        return response()->json($this->offres->toutes());
    }

    public function traiter(Request $request, $id)
    {
        $data = $request->validate(['statut' => 'required|in:acceptee,refusee']);

        return response()->json($this->offres->traiter($id, $data['statut']));
    }
}