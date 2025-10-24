/**
 * ---------------------------------------------------
 * CONTACT FORM LOGIC (MOCK SUBMISSION)
 * ---------------------------------------------------
 */

function setupContactForm() {
    const form = document.getElementById('contact-form');
    const subjectSelect = document.getElementById('subject');
    const quoteFields = document.getElementById('quote-fields');
    const fileInput = document.getElementById('file-upload');
    const statusEl = document.getElementById('file-upload-status');
    const messageEl = document.getElementById('form-message');

    // 1. Toggle visibility of quote-specific fields
    subjectSelect.addEventListener('change', (e) => {
        if (e.target.value === 'quote') {
            quoteFields.style.display = 'block';
        } else {
            quoteFields.style.display = 'none';
        }
    });

    // 2. Mock File Size/Type Check (Client-side)
    fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
            const file = fileInput.files[0];
            const maxSizeBytes = 5 * 1024 * 1024; // 5MB

            if (file.size > maxSizeBytes) {
                statusEl.textContent = 'File too large (Max 5MB). Please choose a smaller file.';
                statusEl.classList.add('text-danger');
                fileInput.value = ''; // Clear the input
            } else {
                statusEl.textContent = `File ready: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
                statusEl.classList.remove('text-danger');
            }
        }
    });
    
    // 3. Mock Form Submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const subject = subjectSelect.value;
        const name = document.getElementById('name').value;
        
        // Disable button and show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';

        // Simulate network delay
        setTimeout(() => {
            messageEl.textContent = `Thank you, ${name}! Your ${subject} inquiry has been received. We will respond within 48 hours.`;
            messageEl.classList.add('text-success');
            
            // Re-enable and reset state
            submitBtn.disabled = false;
            submitBtn.textContent = 'Send Inquiry';
            form.reset();
            quoteFields.style.display = 'none';
            statusEl.textContent = '';

            window.analytics.trackEvent('Contact', 'Form Submission', subject);
        }, 1500);

        // Security Note for College Project: 
        // In a real application, the data (including the file) would be sent
        // to a secure server-side endpoint (like Firebase or a Node.js server)
        // for rate-limiting, virus scanning, and storage.
    });
}

document.addEventListener('DOMContentLoaded', setupContactForm);