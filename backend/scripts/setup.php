<?php

/**
 * One-command setup for a fresh clone:
 *
 *     php backend/scripts/setup.php
 *
 * Installs the dependencies, prepares backend/.env, creates the MySQL database
 * and imports the shop dump, links the public storage folder and runs the
 * migrations. Running it again is safe - it only fills in what is missing.
 */

$root = dirname(__DIR__, 2);

function step(string $message): void
{
    echo PHP_EOL . '== ' . $message . PHP_EOL;
}

function run(string $command, string $cwd): int
{
    $previous = getcwd();
    chdir($cwd);
    echo '> ' . $command . PHP_EOL;
    passthru($command, $code);
    chdir($previous);

    if ($code !== 0) {
        echo 'WARNING: "' . $command . '" failed with exit code ' . $code . PHP_EOL;
    }

    return $code;
}

function envValue(string $file, string $key, string $default = ''): string
{
    foreach (file($file, FILE_IGNORE_NEW_LINES) ?: [] as $line) {
        $line = trim($line);
        if ($line === '' || $line[0] === '#' || ! str_contains($line, '=')) {
            continue;
        }
        [$name, $value] = explode('=', $line, 2);
        if (trim($name) === $key) {
            return trim(trim($value), "\"'");
        }
    }

    return $default;
}

/** Split a dump into statements without breaking on quotes or comments. */
function statements(string $sql): array
{
    $statements = [];
    $buffer = '';
    $length = strlen($sql);
    $quote = null;
    $lineComment = false;
    $blockMode = null; // 'skip' for plain comments, 'exec' for MySQL /*! ... */ blocks

    for ($i = 0; $i < $length; $i++) {
        $char = $sql[$i];
        $next = $sql[$i + 1] ?? '';

        if ($lineComment) {
            if ($char === "\n") {
                $lineComment = false;
                $buffer .= $char;
            }
            continue;
        }
        if ($blockMode !== null) {
            if ($char === '*' && $next === '/') {
                $blockMode = null;
                $i++;
                continue;
            }
            if ($blockMode === 'exec') {
                $buffer .= $char;
            }
            continue;
        }
        if ($quote !== null) {
            if ($char === '\\') {
                $buffer .= $char . ($sql[$i + 1] ?? '');
                $i++;
                continue;
            }
            if ($char === $quote) {
                $quote = null;
            }
            $buffer .= $char;
            continue;
        }

        if (($char === '-' && $next === '-') || $char === '#') {
            $lineComment = true;
            continue;
        }
        if ($char === '/' && $next === '*') {
            if (($sql[$i + 2] ?? '') === '!') {
                // /*!40101 SET ... */ - MySQL runs it, drop the version number.
                $j = $i + 3;
                while (isset($sql[$j]) && ctype_digit($sql[$j])) {
                    $j++;
                }
                $i = $j - 1;
                $blockMode = 'exec';
            } else {
                $blockMode = 'skip';
                $i += 1;
            }
            continue;
        }
        if ($char === ';') {
            if (trim($buffer) !== '') {
                $statements[] = trim($buffer);
            }
            $buffer = '';
            continue;
        }
        if ($char === "'" || $char === '"' || $char === '`') {
            $quote = $char;
        }

        $buffer .= $char;
    }

    if (trim($buffer) !== '') {
        $statements[] = trim($buffer);
    }

    return $statements;
}

step('PHP dependencies');
run('composer install --no-interaction --no-progress', $root . '/backend');

step('Environment file');
$envFile = $root . '/backend/.env';
if (! is_file($envFile)) {
    copy($root . '/backend/.env.example', $envFile);
    echo 'backend/.env created from .env.example' . PHP_EOL;
}
if (envValue($envFile, 'APP_KEY') === '') {
    run('php artisan key:generate --force', $root . '/backend');
}

step('Database');
$host = envValue($envFile, 'DB_HOST', '127.0.0.1');
$port = envValue($envFile, 'DB_PORT', '3306');
$database = envValue($envFile, 'DB_DATABASE', 'sofa_house');
$username = envValue($envFile, 'DB_USERNAME', 'root');
$password = envValue($envFile, 'DB_PASSWORD');

try {
    $pdo = new PDO("mysql:host={$host};port={$port};charset=utf8mb4", $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);
} catch (PDOException $exception) {
    echo 'Cannot reach MySQL at ' . $host . ':' . $port . ' - ' . $exception->getMessage() . PHP_EOL;
    echo 'Start MySQL and check the DB_* values in backend/.env.' . PHP_EOL;
    exit(1);
}

$pdo->exec("CREATE DATABASE IF NOT EXISTS `{$database}` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
echo "database `{$database}` ready" . PHP_EOL;

$existing = $pdo->query("SHOW TABLES FROM `{$database}`")->fetchAll(PDO::FETCH_COLUMN);
$count = in_array('products', $existing, true)
    ? (int) $pdo->query("SELECT COUNT(*) FROM `{$database}`.`products`")->fetchColumn()
    : 0;
$dump = $root . '/sofa_house.sql';

if ($count > 0) {
    echo "database already holds {$count} products - keeping it" . PHP_EOL;
} elseif (! is_file($dump)) {
    echo 'sofa_house.sql is missing - run the migrations only' . PHP_EOL;
} else {
    echo 'importing sofa_house.sql ...' . PHP_EOL;
    $pdo->exec("USE `{$database}`");
    $imported = 0;
    foreach (statements(file_get_contents($dump)) as $statement) {
        // The dump is imported into the database from .env, never into another one.
        if (preg_match('/^(CREATE DATABASE|USE)\b/i', $statement)) {
            continue;
        }
        try {
            $pdo->exec($statement);
        } catch (PDOException $exception) {
            file_put_contents(sys_get_temp_dir() . '/failed-statement.sql', $statement);
            echo 'Import failed on: ' . substr($statement, 0, 200) . PHP_EOL;
            throw $exception;
        }
        $imported++;
    }
    echo "imported {$imported} statements" . PHP_EOL;
}

step('Migrations');
run('php artisan migrate --force --no-interaction', $root . '/backend');

step('Public storage link');
if (! file_exists($root . '/backend/public/storage')) {
    run('php artisan storage:link', $root . '/backend');
} else {
    echo 'backend/public/storage already exists' . PHP_EOL;
}

step('Node dependencies');
run('npm install --no-audit --no-fund', $root);
run('npm install --no-audit --no-fund', $root . '/frontend');

step('Done');
echo 'Start the shop with: npm run dev' . PHP_EOL;
echo 'Storefront: http://localhost:3000   Admin: http://localhost:3000/superadmin' . PHP_EOL;
