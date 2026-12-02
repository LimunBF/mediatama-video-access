<?php

namespace App\Providers;

use App\Models\User;
use App\Policies\CustomerPolicy;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Console\ServeCommand;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Inertia\ExceptionResponse;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if (PHP_OS_FAMILY === 'Windows') {
            ServeCommand::$passthroughVariables = array_values(array_unique([
                ...ServeCommand::$passthroughVariables,
                'TEMP',
                'TMP',
            ]));
        }

        Gate::policy(User::class, CustomerPolicy::class);
        $this->configureDefaults();

        Inertia::handleExceptionsUsing(function (ExceptionResponse $response): ExceptionResponse|Response {
            $request = $response->request;

            if ($request->expectsJson()
                || $request->is('api/*', 'videos/*/stream', 'admin/videos/*/preview')
                || (! $request->acceptsHtml() && ! $request->headers->has('X-Inertia'))
                || (config('app.debug') && $response->statusCode() === 500)
                || ! in_array($response->statusCode(), [403, 404, 413, 419, 429, 500, 503], true)) {
                return $response;
            }

            $page = $response->render('error', ['status' => $response->statusCode()])->toResponse($request);

            foreach (['Retry-After', 'X-RateLimit-Limit', 'X-RateLimit-Remaining'] as $header) {
                if ($response->response->headers->has($header)) {
                    $page->headers->set($header, $response->response->headers->all($header));
                }
            }

            return $page;
        });
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
