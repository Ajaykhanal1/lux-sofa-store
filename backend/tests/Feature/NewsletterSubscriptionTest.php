<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class NewsletterSubscriptionTest extends TestCase
{
    use DatabaseTransactions;

    public function test_email_is_saved(): void
    {
        $this->postJson('/api/newsletter', ['email' => 'Reader@Example.com'])
            ->assertCreated()
            ->assertJsonPath('message', 'You are on the list.');

        $this->assertDatabaseHas('newsletter_subscribers', [
            'email' => 'reader@example.com',
        ]);
    }

    public function test_invalid_email_is_rejected(): void
    {
        $this->postJson('/api/newsletter', ['email' => 'not-an-email'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }
}
