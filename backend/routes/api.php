<?php

use App\Http\Controllers\Api\StudentController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::post('/students', [StudentController::class, 'store'])
        ->middleware('throttle:30,1');
});
