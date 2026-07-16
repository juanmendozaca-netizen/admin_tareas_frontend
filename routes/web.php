<?php
// routes/web.php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn() => redirect()->route('login'));

Route::get('/login', fn() => Inertia::render('Login'))
    ->name('login');
    
Route::get('/register', fn() => Inertia::render('Register'))
    ->name('register');

Route::get('/dashboard', fn() => Inertia::render('Dashboard'))
    ->name('dashboard');

Route::get('/tasks', fn() => Inertia::render('Tasks/Index'))
    ->name('tasks');
