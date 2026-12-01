<?php

namespace App\Http\Responses;

use App\Models\Role;
use Laravel\Fortify\Contracts\LoginResponse;
use Symfony\Component\HttpFoundation\Response;

class RoleLoginResponse implements LoginResponse
{
    public function toResponse($request): Response
    {
        if ($request->wantsJson()) {
            return response()->json(['two_factor' => false]);
        }

        $role = $request->user()->role?->name;
        abort_unless(in_array($role, [Role::ADMIN, Role::CUSTOMER], true), 403);
        $request->session()->forget('url.intended');

        return redirect()->route($role.'.dashboard');
    }
}
