<?php

namespace Tests;

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Laravel\Fortify\Features;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    public function createApplication(): Application
    {
        $app = parent::createApplication();
        $connection = $app['db']->connection();

        if (! $app->environment('testing')
            || $app['config']->get('database.default') !== 'mysql'
            || $connection->getConfig('driver') !== 'mysql'
            || $connection->getConfig('host') !== '127.0.0.1'
            || (string) $connection->getConfig('port') !== '3307'
            || $connection->getConfig('database') !== 'mediatama_video_access_test'
            || $connection->getConfig('username') !== 'mediatama_test'
            || $connection->getConfig('unix_socket')) {
            throw new RuntimeException('Tests require the isolated MySQL test database and account.');
        }

        $identity = $connection->selectOne('SELECT DATABASE() AS database_name, CURRENT_USER() AS account');

        if ($identity->database_name !== 'mediatama_video_access_test'
            || $identity->account !== 'mediatama_test@127.0.0.1') {
            throw new RuntimeException('The connected MySQL database or account is not the isolated test target.');
        }

        return $app;
    }

    protected function skipUnlessFortifyHas(string $feature, ?string $message = null): void
    {
        if (! Features::enabled($feature)) {
            $this->markTestSkipped($message ?? "Fortify feature [{$feature}] is not enabled.");
        }
    }
}
