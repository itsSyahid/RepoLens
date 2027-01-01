<?php

use App\Github;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->file(public_path('ui/index.html')));
Route::get('/api/{owner}/{repo}/{section}', Github::class)
    ->where(['owner' => '[a-zA-Z0-9][a-zA-Z0-9-]{0,38}', 'repo' => '[a-zA-Z0-9_.-]{1,100}'])->middleware('throttle:90,1');
