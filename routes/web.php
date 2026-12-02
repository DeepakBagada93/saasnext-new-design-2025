<?php

use App\Http\Controllers\Admin\AnalyticsController as AdminAnalyticsController;
use App\Http\Controllers\Admin\BillingController as AdminBillingController;
use App\Http\Controllers\Admin\BlogController as AdminBlogController;
use App\Http\Controllers\Admin\ClientController as AdminClientController;
use App\Http\Controllers\Admin\LoginController as AdminLoginController;
use App\Http\Controllers\Admin\PackageController as AdminPackageController;
use App\Http\Controllers\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Admin\ProjectController as AdminProjectController;
use App\Http\Controllers\Admin\RequestController as AdminRequestController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\Client\AgentController;
use App\Http\Controllers\Client\BillingController;
use App\Http\Controllers\Client\DashboardController as ClientDashboardController;
use App\Http\Controllers\Client\DocumentController;
use App\Http\Controllers\Client\LibraryController;
use App\Http\Controllers\Client\ProjectController as ClientProjectController;
use App\Http\Controllers\Client\RequestController as ClientRequestController;
use App\Http\Controllers\Client\SettingController;
use App\Http\Controllers\Client\StoreController as ClientStoreController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SeoController;
use App\Http\Controllers\Site\BlogController;
use App\Http\Controllers\Site\HomeController;
use App\Http\Controllers\Site\NewsletterController;
use App\Http\Controllers\Site\PageController;
use App\Http\Controllers\Site\ServiceLandingController;
use App\Http\Controllers\Site\StoreController;
use Illuminate\Support\Facades\Route;

Route::get('/sitemap.xml', [SeoController::class, 'sitemap'])->name('seo.sitemap');
Route::get('/robots.txt', [SeoController::class, 'robots'])->name('seo.robots');

/*
|--------------------------------------------------------------------------
| Public marketing site
|--------------------------------------------------------------------------
*/
Route::get('/', HomeController::class)->name('home');

Route::get('/about', [PageController::class, 'about'])->name('about');
Route::get('/services', [PageController::class, 'services'])->name('services');
Route::get('/portfolio', [PageController::class, 'portfolio'])->name('portfolio');
Route::get('/portfolio/{id}', [PageController::class, 'portfolioItem'])->name('portfolio.show');
Route::get('/contact', [PageController::class, 'contact'])->name('contact');
Route::post('/contact', [PageController::class, 'contactSubmit'])->name('contact.store');
Route::post('/newsletter/subscribe', [NewsletterController::class, 'subscribe'])->name('newsletter.subscribe');
Route::get('/book', [PageController::class, 'book'])->name('book');
Route::redirect('/documentation', '/contact', 301);

Route::get('/{serviceLanding}', [ServiceLandingController::class, 'show'])
    ->whereIn('serviceLanding', ['ai-agents', 'agentic-websites', 'ai-automation', 'ai-consultant', 'mcp-development'])
    ->name('service-landing');

Route::get('/store', [StoreController::class, 'index'])->name('store.index');
Route::get('/store/{product:slug}', [StoreController::class, 'show'])->name('store.show');

Route::post('/checkout/razorpay/store/{product:slug}', [CheckoutController::class, 'createStoreOrder'])->name('checkout.razorpay.store');
Route::post('/checkout/razorpay/verify', [CheckoutController::class, 'verifyPayment'])->name('checkout.razorpay.verify');
Route::post('/checkout/razorpay/invoice/{invoice}', [CheckoutController::class, 'createInvoiceOrder'])
    ->middleware(['auth', 'verified'])
    ->name('checkout.razorpay.invoice');

Route::get('/blog', [BlogController::class, 'index'])->name('blog.index');
Route::get('/blog/{post:slug}', [BlogController::class, 'show'])->name('blog.show');

Route::get('/{legalPage}', [PageController::class, 'legal'])
    ->whereIn('legalPage', [
        'privacy-policy',
        'terms-of-service',
        'shipping-policy',
        'cancellation-and-refund-policy',
    ])
    ->name('legal');

Route::get('/admin-login', [AdminLoginController::class, 'create'])->name('admin.login');

/*
|--------------------------------------------------------------------------
| Admin Panel — operations command center
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'verified', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::redirect('/', '/admin/analytics');

        Route::get('/analytics', [AdminAnalyticsController::class, 'index'])->name('analytics');

        Route::get('/clients', [AdminClientController::class, 'index'])->name('clients');
        Route::get('/clients/{client}', [AdminClientController::class, 'show'])->name('clients.show');
        Route::delete('/clients/{client}', [AdminClientController::class, 'destroy'])->name('clients.destroy');

        Route::get('/requests', [AdminRequestController::class, 'index'])->name('requests');
        Route::patch('/requests/{serviceRequest}', [AdminRequestController::class, 'update'])->name('requests.update');

        Route::get('/projects', [AdminProjectController::class, 'index'])->name('projects');
        Route::patch('/projects/{project}/status', [AdminProjectController::class, 'updateStatus'])->name('projects.status');
        Route::post('/projects/{project}/milestones', [AdminProjectController::class, 'storeMilestone'])->name('projects.milestones.store');
        Route::patch('/milestones/{milestone}', [AdminProjectController::class, 'updateMilestone'])->name('milestones.update');
        Route::delete('/milestones/{milestone}', [AdminProjectController::class, 'destroyMilestone'])->name('milestones.destroy');

        Route::get('/billing', [AdminBillingController::class, 'index'])->name('billing');
        Route::post('/billing', [AdminBillingController::class, 'store'])->name('billing.store');
        Route::patch('/billing/{invoice}', [AdminBillingController::class, 'update'])->name('billing.update');
        Route::delete('/billing/{invoice}', [AdminBillingController::class, 'destroy'])->name('billing.destroy');

        Route::get('/settings/packages', [AdminPackageController::class, 'index'])->name('packages');
        Route::post('/settings/packages', [AdminPackageController::class, 'store'])->name('packages.store');
        Route::patch('/settings/packages/{package}', [AdminPackageController::class, 'update'])->name('packages.update');
        Route::delete('/settings/packages/{package}', [AdminPackageController::class, 'destroy'])->name('packages.destroy');

        Route::get('/products', [AdminProductController::class, 'index'])->name('products');
        Route::post('/products', [AdminProductController::class, 'store'])->name('products.store');
        Route::post('/products/{product}', [AdminProductController::class, 'update'])->name('products.update');
        Route::delete('/products/{product}', [AdminProductController::class, 'destroy'])->name('products.destroy');

        Route::get('/blogs', [AdminBlogController::class, 'index'])->name('blogs');
        Route::post('/blogs', [AdminBlogController::class, 'store'])->name('blogs.store');
        Route::post('/blogs/{blogPost:id}', [AdminBlogController::class, 'update'])->name('blogs.update');
        Route::delete('/blogs/{blogPost:id}', [AdminBlogController::class, 'destroy'])->name('blogs.destroy');
    });

/**
 * Role-aware dashboard entry point. Keeps the legacy Breeze route working
 * while sending clients into the AI Business Command Center.
 */
Route::get('/dashboard', function () {
    $user = request()->user();

    if (! $user) {
        return redirect()->route('login');
    }

    return $user->isAdmin()
        ? redirect('/')
        : redirect()->route('client.dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

/*
|--------------------------------------------------------------------------
| Client Portal — AI Business Command Center
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'verified', 'role:client'])
    ->prefix('client')
    ->name('client.')
    ->group(function () {
        Route::redirect('/', '/client/dashboard');

        Route::get('/dashboard', [ClientDashboardController::class, 'index'])->name('dashboard');

        Route::get('/agents', [AgentController::class, 'index'])->name('agents');

        Route::get('/store', [ClientStoreController::class, 'index'])->name('store');
        Route::post('/store/custom-request', [ClientStoreController::class, 'customRequest'])->name('store.custom');
        Route::get('/store/{product:slug}', [ClientStoreController::class, 'show'])->name('store.show');
        Route::post('/store/{product:slug}/checkout', [ClientStoreController::class, 'checkout'])->name('store.checkout');

        Route::get('/library', [LibraryController::class, 'index'])->name('library');

        Route::get('/projects', [ClientProjectController::class, 'index'])->name('projects');
        Route::get('/projects/{id}', [ClientProjectController::class, 'show'])->name('projects.show');

        Route::get('/requests', [ClientRequestController::class, 'index'])->name('requests');
        Route::post('/requests', [ClientRequestController::class, 'store'])->name('requests.store');

        Route::get('/billing', [BillingController::class, 'index'])->name('billing');
        Route::get('/billing/{id}', [BillingController::class, 'show'])->name('billing.show');

        Route::get('/documents', [DocumentController::class, 'index'])->name('documents');

        Route::get('/settings', [SettingController::class, 'index'])->name('settings');
        Route::put('/settings', [SettingController::class, 'update'])->name('settings.update');
        Route::post('/settings/agents/{agent}/rotate-key', [SettingController::class, 'rotateApiKey'])
            ->name('settings.agents.rotate');
    });

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
