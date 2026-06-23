<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Notifications\Notifiable;

class Utilisateur extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $table = 'utilisateurs';

    protected $fillable = [
        'nom',
        'email',
        'telephone',
        'mot_de_passe',
        'role',
        'boutique_id'
    ];

    protected $hidden = [
        'mot_de_passe',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
    ];

    // Relations sécurisées (optionnelles)
    public function client()
{
    return $this->hasOne(Client::class, 'utilisateur_id', 'id');
}

   public function producteur()
{
    return $this->hasOne(Producteur::class, 'utilisateur_id', 'id');
}
}