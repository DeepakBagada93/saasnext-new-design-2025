<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ServiceLandingController extends Controller
{
    public function show(Request $request, string $slug): Response
    {
        $pages = config('service_landings');
        abort_unless(isset($pages[$slug]), 404);

        return Inertia::render('ServiceLanding', $pages[$slug]);
    }
}
