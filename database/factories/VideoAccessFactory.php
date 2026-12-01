<?php

namespace Database\Factories;

use App\Models\AccessRequest;
use App\Models\VideoAccess;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<VideoAccess>
 */
class VideoAccessFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'access_request_id' => AccessRequest::factory(),
            'starts_at' => now(),
            'expires_at' => now()->addHour(),
        ];
    }
}
