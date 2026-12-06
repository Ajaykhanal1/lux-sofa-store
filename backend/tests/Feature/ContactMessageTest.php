<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class ContactMessageTest extends TestCase
{
    use DatabaseTransactions;

    public function test_enquiry_is_saved(): void
    {
        $response = $this->postJson('/api/contact', [
            'name' => 'Sofa Buyer',
            'email' => 'buyer@example.com',
            'phone' => '9851095923',
            'subject' => 'product',
            'message' => 'Do you have a three seater fabric sofa?',
        ]);

        $response->assertCreated()->assertJsonPath('message', 'Message sent successfully');

        $this->assertDatabaseHas('contact_messages', [
            'email' => 'buyer@example.com',
            'phone' => '9851095923',
            'subject' => 'product',
        ]);
    }

    public function test_invalid_phone_is_rejected(): void
    {
        $this->postJson('/api/contact', [
            'name' => 'Sofa Buyer',
            'email' => 'buyer@example.com',
            'phone' => '123',
            'subject' => 'product',
            'message' => 'Do you have a three seater fabric sofa?',
        ])->assertUnprocessable()->assertJsonValidationErrors('phone');
    }
}
