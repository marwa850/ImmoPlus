<?php

namespace App\Exceptions;

use Exception;

// Lancée par les services quand une règle de gestion n'est pas respectée
class RegleMetierException extends Exception
{
    // Laravel appelle cette méthode pour fabriquer la réponse HTTP
    public function render()
    {
        return response()->json(['message' => $this->getMessage()], 422);
    }
}