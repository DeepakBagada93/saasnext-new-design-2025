<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Support\SeoManager;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ServiceLandingController extends Controller
{
    public function show(Request $request, string $slug): Response
    {
        $pages = config('service_landings');
        abort_unless(isset($pages[$slug]), 404);

        $page = $pages[$slug];
        $baseUrl = rtrim(config('app.url') ?: 'https://saasnext.in', '/');

        SeoManager::set($request, [
            'title' => "{$page['title']} · SaaSNext",
            'description' => $page['description'],
            'extra_graph' => array_filter([
                [
                    '@type' => 'Service',
                    'name' => $page['title'],
                    'description' => $page['description'],
                    'url' => "{$baseUrl}/{$slug}",
                    'provider' => ['@id' => "{$baseUrl}/#organization"],
                ],
                ! empty($page['faqs']) ? SeoManager::faqSchema($page['faqs']) : null,
            ]),
        ]);

        return Inertia::render('ServiceLanding', $page);
    }
}
