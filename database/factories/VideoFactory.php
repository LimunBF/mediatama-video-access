<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\Video;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Video>
 */
class VideoFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'uploaded_by' => User::factory()->admin(),
            'title' => fake()->sentence(),
            'description' => fake()->paragraph(),
            'file_path' => 'videos/'.fake()->uuid().'.mp4',
            'original_filename' => 'sample.mp4',
            'mime_type' => 'video/mp4',
            'file_size' => 1024,
        ];
    }
}
