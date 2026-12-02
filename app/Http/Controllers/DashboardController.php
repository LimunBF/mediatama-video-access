<?php

namespace App\Http\Controllers;

use App\Models\AccessRequest;
use App\Models\Role;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function admin(): Response
    {
        $now = now();
        $recent = AccessRequest::query()->with(['customer:id,name', 'video:id,title', 'videoAccess'])
            ->latest('id')->limit(5)->get()->map(fn (AccessRequest $item) => [
                'id' => $item->id,
                'title' => $item->video->title,
                'customer' => $item->customer->name,
                'requested_at' => $item->created_at->toIso8601String(),
                'access' => $item->accessSummary($now),
            ]);

        return Inertia::render('dashboard', [
            'role' => 'admin',
            'stats' => [
                'customers' => User::query()->whereHas('role', fn ($role) => $role->where('name', Role::CUSTOMER))->count(),
                'videos' => Video::query()->count(),
                'pending' => AccessRequest::query()->where('status', AccessRequest::PENDING)->count(),
                'active' => VideoAccess::query()->active($now)->whereHas('accessRequest', fn ($query) => $query->where('status', AccessRequest::APPROVED))->count(),
            ],
            'recent' => $recent,
        ]);
    }

    public function customer(Request $request): Response
    {
        $now = now();
        $customer = $request->user();
        $grants = VideoAccess::query()->whereHas('accessRequest', fn ($query) => $query
            ->where('customer_id', $customer->id)->where('status', AccessRequest::APPROVED));
        $recent = Video::query()->select(['id', 'title'])
            ->with(['accessRequests' => fn ($query) => $query->forCatalog($customer, $now)->limit(1)])
            ->latest('id')->limit(5)->get()->map(fn (Video $video) => [
                'id' => $video->id,
                'title' => $video->title,
                'access' => $video->accessRequests->first()?->accessSummary($now),
            ]);

        return Inertia::render('dashboard', [
            'role' => 'customer',
            'stats' => [
                'videos' => Video::query()->count(),
                'active' => (clone $grants)->active($now)->count(),
                'pending' => $customer->accessRequests()->where('status', AccessRequest::PENDING)->count(),
                'scheduled' => $grants->current($now)->where('starts_at', '>', $now)->count(),
            ],
            'recent' => $recent,
        ]);
    }
}
