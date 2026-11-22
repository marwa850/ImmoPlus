<?php

namespace App\Http\Controllers;

use App\Services\AnnonceService;
use Illuminate\Http\Request;

class AnnonceController extends Controller
{
    public function __construct(private AnnonceService $annonces) {}

    public function index(Request $request)
    {
        return response()->json($this->annonces->liste($request->all()));
    }

    public function show($id)
    {
        return response()->json($this->annonces->detail($id));
    }
}