<?php

namespace App\Models;

use Database\Factories\VideoFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Video extends Model
{
    /** @use HasFactory<VideoFactory> */
    use HasFactory;

    protected $fillable = ['uploaded_by', 'title', 'description', 'file_path', 'original_filename', 'mime_type', 'file_size'];

    protected $hidden = ['file_path'];

    /** @return BelongsTo<User, $this> */
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    /** @return HasMany<AccessRequest, $this> */
    public function accessRequests(): HasMany
    {
        return $this->hasMany(AccessRequest::class);
    }
}
