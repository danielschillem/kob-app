<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Utilisateur;
use App\Models\Commande;

class Client extends Model
{
    protected $fillable = [
        'utilisateur_id',
        'adresse'
    ];

    /**
     * Le client appartient à un utilisateur
     */
    public function utilisateur()
    {
        return $this->belongsTo(Utilisateur::class);
    }

    /**
     * Un client peut avoir plusieurs commandes
     */
    public function commandes()
    {
        return $this->hasMany(Commande::class);
    }
}