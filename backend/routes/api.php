<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\UserImportController;
use App\Http\Controllers\Api\StageController;
use App\Http\Controllers\Api\AssignmentController;
use App\Http\Controllers\Api\ConversationController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\DocumentController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\PfeProjectController;
use App\Http\Controllers\Api\PfePhaseController;
use App\Http\Controllers\Api\PfeDeliverableController;

Route::middleware('throttle:5,1')->group(function () {
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/auth/reset-password', [AuthController::class, 'resetPassword']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::put('/profile/password', [AuthController::class, 'updatePassword']);

    Route::middleware('role:admin')->group(function () {
        Route::apiResource('users', UserController::class);
        Route::patch('/users/{user}/status', [UserController::class, 'updateStatus']);
        Route::apiResource('stages', StageController::class)->except('index');
        Route::patch('/stages/{stage}/status', [StageController::class, 'updateStatus']);
        Route::apiResource('assignments', AssignmentController::class);
    });

    Route::post('/users/import', [UserImportController::class, 'store'])->middleware('role:admin,encadrant');

    Route::middleware('role:encadrant')->group(function () {
        Route::get('/my-interns', [AssignmentController::class, 'myInterns']);
        Route::get('/my-interns/{id}', [AssignmentController::class, 'showIntern']);
        Route::post('/announcements', [ConversationController::class, 'createAnnouncement']);
    });

    Route::middleware('role:stagiaire')->group(function () {
        Route::get('/my-supervisor', [AssignmentController::class, 'mySupervisor']);
    });

    Route::middleware('role:encadrant,stagiaire')->group(function () {
        Route::get('/conversations', [ConversationController::class, 'index']);
        Route::post('/conversations', [ConversationController::class, 'store']);
        Route::get('/conversations/{conversation}', [ConversationController::class, 'show']);
        Route::get('/conversations/{conversation}/messages', [MessageController::class, 'index']);
        Route::post('/conversations/{conversation}/messages', [MessageController::class, 'store']);
        Route::post('/messages/{message}/read', [MessageController::class, 'markAsRead']);
    });

    Route::get('/documents', [DocumentController::class, 'index']);
    Route::post('/documents', [DocumentController::class, 'store']);
    Route::get('/documents/{document}', [DocumentController::class, 'show']);
    Route::get('/documents/{document}/download', [DocumentController::class, 'download']);
    Route::delete('/documents/{document}', [DocumentController::class, 'destroy']);

    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/{notification}/read', [NotificationController::class, 'markAsRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);

    Route::get('/stages', [StageController::class, 'index'])->middleware('role:admin,encadrant');
    Route::get('/dashboard', [DashboardController::class, 'dashboard']);
    Route::get('/statistics', [DashboardController::class, 'statistics'])->middleware('role:admin,encadrant');

    Route::get('/pfe-projects', [PfeProjectController::class, 'index']);
    Route::get('/pfe-projects/{id}', [PfeProjectController::class, 'show']);
    Route::post('/pfe-projects', [PfeProjectController::class, 'store']);
    Route::put('/pfe-projects/{id}', [PfeProjectController::class, 'update']);

    Route::get('/pfe-projects/{projectId}/phases', [PfePhaseController::class, 'index']);
    Route::put('/pfe-phases/{id}', [PfePhaseController::class, 'update']);
    Route::patch('/pfe-phases/{id}/status', [PfePhaseController::class, 'updateStatus']);

    Route::get('/pfe-projects/{projectId}/deliverables', [PfeDeliverableController::class, 'index']);
    Route::post('/pfe-deliverables', [PfeDeliverableController::class, 'store']);
    Route::put('/pfe-deliverables/{id}', [PfeDeliverableController::class, 'update']);
    Route::get('/pfe-deliverables/{id}/download', [PfeDeliverableController::class, 'download']);
    Route::delete('/pfe-deliverables/{id}', [PfeDeliverableController::class, 'destroy']);
    Route::post('/pfe-deliverables/{id}/review', [PfeDeliverableController::class, 'review']);
});
