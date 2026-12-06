<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Intervention\Image\ImageManager;

class MediaController extends Controller
{
    private const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    private const ALLOWED_IMAGE_EXTS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    private const ALLOWED_VIDEO_MIMES = ['video/mp4', 'video/webm', 'video/quicktime'];
    private const ALLOWED_VIDEO_EXTS = ['mp4', 'webm', 'mov'];
    private const FORBIDDEN_EXTENSIONS = ['php', 'phtml', 'phar', 'html', 'htm', 'js', 'jsx', 'cgi', 'pl', 'py', 'asp', 'aspx', 'exe', 'sh', 'bat'];

    private function validateMedia(Request $request, string $field, bool $isMultiple = false): array
    {
        $file = $request->file($field);
        if (!$file) {
            throw ValidationException::withMessages([$field => ['File is required']]);
        }
        $files = is_array($file) ? $file : [$file];

        foreach ($files as $f) {
            if (!$f->isValid()) {
                throw ValidationException::withMessages([$field => ['Upload failed']]);
            }
            $ext = strtolower($f->getClientOriginalExtension());
            $mime = strtolower($f->getMimeType() ?? '');

            if (in_array($ext, self::FORBIDDEN_EXTENSIONS, true)) {
                throw ValidationException::withMessages([$field => ['File type not allowed']]);
            }
            if (str_contains($mime, 'php') || str_contains($mime, 'html') || str_contains($mime, 'script') || str_contains($mime, 'executable')) {
                throw ValidationException::withMessages([$field => ['File type not allowed']]);
            }
            $isImage = str_starts_with($mime, 'image/');
            $isVideo = str_starts_with($mime, 'video/');
            if ($isImage) {
                if (!in_array($mime, self::ALLOWED_IMAGE_MIMES, true) || !in_array($ext, self::ALLOWED_IMAGE_EXTS, true)) {
                    throw ValidationException::withMessages([$field => ['Image type not allowed']]);
                }
            } elseif ($isVideo) {
                if (!in_array($mime, self::ALLOWED_VIDEO_MIMES, true) || !in_array($ext, self::ALLOWED_VIDEO_EXTS, true)) {
                    throw ValidationException::withMessages([$field => ['Video type not allowed']]);
                }
            } else {
                throw ValidationException::withMessages([$field => ['File type not allowed']]);
            }
        }

        return $files;
    }

    private function getUniqueFileName($uploadPath, $originalName)
    {
        $pathInfo = pathinfo($originalName);
        $base = $pathInfo['filename'];
        $extension = isset($pathInfo['extension']) ? '.' . $pathInfo['extension'] : '';
        $slug = preg_replace('/[^A-Za-z0-9._-]+/', '-', $base) ?? $base;
        $slug = trim($slug, '-') ?: 'file';

        $fileName = $slug . $extension;
        $counter = 1;

        while (Storage::disk('public')->exists($uploadPath . '/' . $fileName)) {
            $fileName = $slug . '_' . $counter . $extension;
            $counter++;
        }

        return $fileName;
    }

    public static function convertToWebp($file): \Illuminate\Http\UploadedFile
    {
        $mime = $file->getMimeType() ?? '';
        if (!str_starts_with($mime, 'image/') || $mime === 'image/webp') {
            return $file;
        }

        $manager = new ImageManager(\Intervention\Image\Drivers\Gd\Driver::class);
        $img = $manager->decode($file->getPathname());
        $webpPath = $file->getPathname() . '.webp';
        file_put_contents($webpPath, $img->encode(new \Intervention\Image\Encoders\WebpEncoder(85))->toString());

        return new \Illuminate\Http\UploadedFile(
            $webpPath,
            pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME) . '.webp',
            'image/webp',
            null,
            true
        );
    }

    public static function publicUrl(Request $request, string $path): string
    {
        $url = Storage::disk('public')->url($path);
        $host = parse_url($url, PHP_URL_HOST);
        if ($host && !in_array($host, ['localhost', '127.0.0.1'], true)) {
            return preg_replace('#^http://#', 'https://', $url) ?? $url;
        }
        $pathPart = parse_url($url, PHP_URL_PATH) ?: '/' . ltrim($path, '/');
        return $request->getScheme() . '://' . $request->getHttpHost() . $pathPart;
    }

    public function index(Request $request)
    {
        $search = $request->query('search');
        $type = $request->query('type');
        $perPage = $request->query('per_page', 30);

        $query = Media::query()->orderBy('created_at', 'desc');

        if ($search) {
            $query->where('name', 'like', "%{$search}%");
        }

        if ($type) {
            if ($type === 'image') {
                $query->where('mime_type', 'like', 'image/%');
            } elseif ($type === 'video') {
                $query->where('mime_type', 'like', 'video/%');
            } elseif ($type === 'audio') {
                $query->where('mime_type', 'like', 'audio/%');
            }
        }

        $media = $query->paginate(max(1, min((int) $perPage, 100)));

        return $media;
    }

    public function store(Request $request)
    {
        $request->validate([
            'file' => 'required|file|max:10240',
        ]);

        $files = $this->validateMedia($request, 'file');
        $originalName = $files[0]->getClientOriginalName();
        $originalMime = $files[0]->getMimeType() ?? '';
        $isImage = str_starts_with($originalMime, 'image/') && $originalMime !== 'image/webp';
        $file = $isImage ? self::convertToWebp($files[0]) : $files[0];

        $extension = $file->getClientOriginalExtension();
        $mimeType = $file->getMimeType();
        $size = $file->getSize();

        $uploadPath = 'uploads/media/' . date('Y/m');
        $fileName = $this->getUniqueFileName($uploadPath, $file->getClientOriginalName());

        Storage::disk('public')->putFileAs($uploadPath, $file, $fileName);

        $url = self::publicUrl($request, $uploadPath . '/' . $fileName);
        $path = storage_path('app/public/' . $uploadPath . '/' . $fileName);

        $media = Media::create([
            'name' => pathinfo($originalName, PATHINFO_FILENAME),
            'file_name' => $originalName,
            'mime_type' => $mimeType,
            'extension' => $extension,
            'size' => $size,
            'url' => $url,
            'path' => $uploadPath . '/' . $fileName,
            'thumbnail' => str_starts_with($mimeType, 'image/') ? $url : null,
            'uploaded_by' => $request->user()?->id,
        ]);

        return response()->json($media, 201);
    }

    public function destroy($id)
    {
        $media = Media::findOrFail($id);

        if ($media->path) {
            $filePath = $media->path;

            if (Storage::disk('public')->exists($filePath)) {
                Storage::disk('public')->delete($filePath);
            }
        }

        $media->delete();

        return response()->json(['message' => 'Media deleted successfully']);
    }

    public function uploadMultiple(Request $request)
    {
        $request->validate([
            'files' => 'required|array',
            'files.*' => 'file|max:10240',
        ]);

        $files = $this->validateMedia($request, 'files', true);
        $uploaded = [];

        foreach ($files as $origFile) {
            $originalName = $origFile->getClientOriginalName();
            $originalMime = $origFile->getMimeType() ?? '';
            $isImage = str_starts_with($originalMime, 'image/') && $originalMime !== 'image/webp';
            $file = $isImage ? self::convertToWebp($origFile) : $origFile;

            $extension = $file->getClientOriginalExtension();
            $mimeType = $file->getMimeType();
            $size = $file->getSize();

            $uploadPath = 'uploads/media/' . date('Y/m');
            $fileName = $this->getUniqueFileName($uploadPath, $file->getClientOriginalName());
            Storage::disk('public')->putFileAs($uploadPath, $file, $fileName);

            $url = self::publicUrl($request, $uploadPath . '/' . $fileName);

            $media = Media::create([
                'name' => pathinfo($originalName, PATHINFO_FILENAME),
                'file_name' => $originalName,
                'mime_type' => $mimeType,
                'extension' => $extension,
                'size' => $size,
                'url' => $url,
                'path' => $uploadPath . '/' . $fileName,
                'thumbnail' => str_starts_with($mimeType, 'image/') ? $url : null,
                'uploaded_by' => $request->user()?->id,
            ]);

            $uploaded[] = $media;
        }

        return response()->json($uploaded, 201);
    }
}
