<?php

use App\Http\Controllers\DonationPledgeController;
use App\Http\Controllers\InquiryController;
use App\Http\Controllers\SeoController;
use App\Http\Controllers\TrustPageController;
use Illuminate\Support\Facades\Route;

Route::get('/', [TrustPageController::class, 'home'])->name('home');
Route::get('/about', [TrustPageController::class, 'about'])->name('about');
Route::get('/programs', [TrustPageController::class, 'programs'])->name('programs.index');
Route::get('/programs/{slug}', [TrustPageController::class, 'programDetail'])->name('programs.show');
Route::get('/transparency', [TrustPageController::class, 'transparency'])->name('transparency');
Route::get('/donate', [TrustPageController::class, 'donate'])->name('donate');
Route::get('/contact', [TrustPageController::class, 'contact'])->name('contact');

Route::post('/contact', [InquiryController::class, 'store'])->name('contact.store');
Route::post('/donate/pledge', [DonationPledgeController::class, 'store'])->name('donate.pledge');

Route::get('/sitemap.xml', [SeoController::class, 'sitemap'])->name('sitemap');
Route::get('/robots.txt', [SeoController::class, 'robots'])->name('robots');
