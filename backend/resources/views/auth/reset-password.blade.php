<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reset Password</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-50">
    <div class="min-h-screen flex items-center justify-center py-12 px-4">
        <div class="max-w-md w-full bg-white p-8 rounded-lg shadow-md">
            <h2 class="text-2xl font-light text-center mb-6">Reset Password</h2>
            
            <form id="resetForm" class="space-y-4">
                <input type="hidden" id="token" value="{{ $token }}">
                <input type="hidden" id="email" value="{{ request('email') }}">
                
                <div>
                    <input type="email" id="email" name="email" placeholder="Email address" required
                        class="w-full h-12 px-4 border border-gray-200 focus:border-black focus:outline-none text-sm"
                        value="{{ request('email') }}">
                </div>
                
                <div>
                    <input type="password" id="password" name="password" placeholder="New Password" required minlength="8"
                        class="w-full h-12 px-4 border border-gray-200 focus:border-black focus:outline-none text-sm">
                </div>
                
                <div>
                    <input type="password" id="password_confirmation" name="password_confirmation" placeholder="Confirm Password" required minlength="8"
                        class="w-full h-12 px-4 border border-gray-200 focus:border-black focus:outline-none text-sm">
                </div>
                
                <div id="error" class="hidden p-3 bg-red-50 text-red-600 text-sm"></div>
                <div id="success" class="hidden p-3 bg-green-50 text-green-600 text-sm"></div>
                
                <button type="submit" 
                    class="w-full h-12 bg-black text-white text-xs uppercase tracking-widest font-medium hover:bg-gray-800 transition-colors">
                    Reset Password
                </button>
            </form>
            
            <div class="mt-6 text-center">
                <a href="/login" class="text-sm text-gray-500 hover:text-black">Back to Sign In</a>
            </div>
        </div>
    </div>
    
    <script>
        document.getElementById('resetForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const token = document.getElementById('token').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const passwordConfirmation = document.getElementById('password_confirmation').value;
            
            const errorDiv = document.getElementById('error');
            const successDiv = document.getElementById('success');
            
            errorDiv.classList.add('hidden');
            successDiv.classList.add('hidden');
            
            if (password !== passwordConfirmation) {
                errorDiv.textContent = 'Passwords do not match';
                errorDiv.classList.remove('hidden');
                return;
            }
            
            try {
                const response = await fetch('/api/reset-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ token, email, password, password_confirmation: passwordConfirmation })
                });
                
                const data = await response.json();
                
                if (response.ok) {
                    successDiv.textContent = 'Password reset successfully! Redirecting to login...';
                    successDiv.classList.remove('hidden');
                    setTimeout(() => {
                        window.location.href = '/login';
                    }, 2000);
                } else {
                    errorDiv.textContent = data.error || 'Failed to reset password';
                    errorDiv.classList.remove('hidden');
                }
            } catch (err) {
                errorDiv.textContent = 'An error occurred. Please try again.';
                errorDiv.classList.remove('hidden');
            }
        });
    </script>
</body>
</html>
