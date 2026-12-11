<?php

namespace Tests;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

abstract class DatabaseTestCase extends TestCase
{
    use RefreshDatabase {
        refreshDatabase as protected performDatabaseRefresh;
    }

    public function refreshDatabase()
    {
        if (
            !app()->environment('testing') ||
            DB::connection()->getDriverName() !== 'pgsql' ||
            DB::selectOne('SELECT current_database()')
                ->current_database !== 'eneba_marketplace_test'
        ) {
            throw new \RuntimeException(
                'Unsafe database configuration. Tests aborted.'
            );
        }

        $this->performDatabaseRefresh();
    }
}