<?php

use Illuminate\Support\Facades\Route;

// The backend has no pages of its own; this just confirms it is running.
Route::get('/', fn () => response()->json(['app' => config('app.name'), 'status' => 'running']));
