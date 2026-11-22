<?php

namespace App\Http\Controllers;

use App\Services\VisiteService;
use Illuminate\Http\Request;

class VisiteController extends Controller
{
    public function __construct(private VisiteService $visites) {}

    public function index(Request $request)
    {
        return response()->json($this->visites->duClient($request->user()));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'annonce_id'  => 'required|exists:annonces,id',
            'date_visite' => 'required|date|after:now', // R4 : date dans le futur
            'commentaire' => 'nullable|string|max:500',
        ]);

        return response()->json($this->visites->demander($request->user(), $data), 201);
    }

    public function annuler(Request $request, $id)
    {
        return response()->json($this->visites->annuler($request->user(), $id));
    }
}