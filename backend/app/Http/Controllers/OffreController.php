<?php

namespace App\Http\Controllers;

use App\Services\OffreService;
use Illuminate\Http\Request;

class OffreController extends Controller
{
    public function __construct(private OffreService $offres) {}

    public function index(Request $request)
    {
        return response()->json($this->offres->duClient($request->user()));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'annonce_id' => 'required|exists:annonces,id',
            'montant'    => 'required|numeric|min:1',
            'message'    => 'nullable|string|max:500',
        ]);

        return response()->json($this->offres->envoyer($request->user(), $data), 201);
    }
}