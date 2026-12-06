<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class VerificationCodeMail extends Mailable
{
    public function __construct(
        public string $code,
        public string $purpose = 'email verification',
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Your ' . ($this->purpose === 'password reset' ? 'OTP' : 'verification code') . ' — Lux Sofa',
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: view('emails.verification-code', [
                'code' => $this->code,
                'purpose' => $this->purpose,
            ])->render(),
        );
    }
}
