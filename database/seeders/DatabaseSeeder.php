<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(RoleSeeder::class);

        if (! app()->environment(['local', 'testing'])) {
            return;
        }

        foreach ([Role::ADMIN, Role::CUSTOMER] as $role) {
            $password = config("demo.{$role}_password");

            if (! is_string($password) || $password === '') {
                continue;
            }

            Role::where('name', $role)->firstOrFail()->users()->firstOrCreate(
                ['email' => "{$role}@example.test"],
                ['name' => ucfirst($role).' Demo', 'password' => $password],
            );
        }
    }
}
