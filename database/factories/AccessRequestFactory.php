<?php

namespace Database\Factories;

use App\Models\AccessRequest;
use App\Models\User;
use App\Models\Video;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AccessRequest>
 */
class AccessRequestFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'customer_id' => User::factory(),
            'video_id' => Video::factory(),
            'status' => AccessRequest::PENDING,
        ];
    }
}
