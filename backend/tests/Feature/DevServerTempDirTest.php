<?php

namespace Tests\Feature;

use Illuminate\Foundation\Console\ServeCommand;
use Tests\TestCase;

class DevServerTempDirTest extends TestCase
{
    public function test_dev_server_child_keeps_a_writable_temp_dir(): void
    {
        // `php artisan serve` spawns `php -S` with a filtered environment. Without
        // these the child has no writable temp dir and every upload fails with
        // "File upload error - unable to create a temporary file".
        foreach (['TEMP', 'TMP', 'USERPROFILE'] as $var) {
            $this->assertContains(
                $var,
                ServeCommand::$passthroughVariables,
                "{$var} must be passed through to the dev server child process."
            );
        }
    }
}
