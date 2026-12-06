<?php

/**
 * Refreshes the shop dump that lives in the repository root:
 *
 *     php backend/scripts/export-db.php
 *
 * Writes sofa_house.sql with the current schema and data. The runtime tables
 * (sessions, cache, queued jobs, login tokens) are exported without their rows,
 * so a clone starts with a clean slate instead of someone else's session.
 */

$root = dirname(__DIR__, 2);
$envFile = $root . '/backend/.env';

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

function mysqldumpBinary(): ?string
{
    $candidates = ['mysqldump', 'mysqldump.exe'];

    foreach (['C:/Program Files/MySQL/MySQL Server 8.0/bin/mysqldump.exe', '/usr/local/bin/mysqldump', '/usr/bin/mysqldump'] as $path) {
        if (is_file($path)) {
            return $path;
        }
    }

    $found = trim((string) shell_exec('where mysqldump 2>nul'));
    if ($found !== '') {
        return explode("\n", $found)[0];
    }

    $found = trim((string) shell_exec('command -v mysqldump'));
    if ($found !== '') {
        return $found;
    }

    return null;
}

$host = envValue($envFile, 'DB_HOST', '127.0.0.1');
$port = envValue($envFile, 'DB_PORT', '3306');
$database = envValue($envFile, 'DB_DATABASE', 'sofa_house');
$username = envValue($envFile, 'DB_USERNAME', 'root');
$password = envValue($envFile, 'DB_PASSWORD');

$binary = mysqldumpBinary();
if ($binary === null) {
    echo "mysqldump was not found. Install the MySQL client tools or run:\n";
    echo "  mysqldump --host=$host --port=$port --user=$username --default-character-set=utf8mb4 --single-transaction --skip-lock-tables $database > sofa_house.sql\n";
    exit(1);
}

$command = escapeshellarg($binary)
    . ' --host=' . escapeshellarg($host)
    . ' --port=' . escapeshellarg($port)
    . ' --user=' . escapeshellarg($username)
    . ' --default-character-set=utf8mb4 --single-transaction --skip-lock-tables '
    . escapeshellarg($database);

if ($password !== '') {
    $command = 'set MYSQL_PWD=' . escapeshellarg($password) . ' && ' . $command;
}

echo '> ' . $command . PHP_EOL;
$dump = shell_exec($command);

if (! is_string($dump) || trim($dump) === '') {
    echo 'mysqldump failed - check the DB_* values in backend/.env' . PHP_EOL;
    exit(1);
}

$runtimeTables = ['cache', 'cache_locks', 'jobs', 'job_batches', 'failed_jobs', 'personal_access_tokens', 'sessions'];
$lines = preg_split('/\R/', $dump);
$kept = [];

foreach ($lines as $line) {
    if (preg_match('/^INSERT INTO `(' . implode('|', $runtimeTables) . ')`/', $line)) {
        continue;
    }
    $kept[] = $line;
}

file_put_contents($root . '/sofa_house.sql', implode("\n", $kept) . "\n");

echo 'sofa_house.sql written (' . round(strlen(implode("\n", $kept)) / 1048576, 1) . ' MB)' . PHP_EOL;
