<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Utilisateur;
use App\Models\Boutique;

class Producteur extends Model
{
    protected $fillable = [
        'utilisateur_id',
        'type_culture',
        'localisation',
        'boutique_id'
    ];

    /**
     * Le producteur appartient à un utilisateur
     */
    public function utilisateur()
    {
        return $this->belongsTo(Utilisateur::class);
    }

    /**
     * Le producteur appartient à une boutique
     */
    public function boutique()
    {
        return $this->belongsTo(Boutique::class);
    }
}