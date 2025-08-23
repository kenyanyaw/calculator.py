// Mobile Menu Toggle
function toggleMobileMenu() {
  const mobileNav = document.getElementById('mobile-nav');
  const menuIcon = document.getElementById('menu-icon');
  const closeIcon = document.getElementById('close-icon');
  
  mobileNav.classList.toggle('hidden');
  menuIcon.classList.toggle('hidden');
  closeIcon.classList.toggle('hidden');
}

// Phone number formatting and validation
function formatPhoneNumber(input, countryCode) {
  let number = input.replace(/\D/g, '');
  
  switch(countryCode) {
    case '+1': // US/Canada
      if (number.length >= 6) {
        return number.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
      } else if (number.length >= 3) {
        return number.replace(/(\d{3})(\d{0,3})/, '$1-$2');
      }
      return number;
    
    case '+257': // Burundi
      if (number.length >= 8) {
        return number.replace(/(\d{2})(\d{3})(\d{3})/, '$1 $2 $3');
      } else if (number.length >= 5) {
        return number.replace(/(\d{2})(\d{0,3})/, '$1 $2');
      }
      return number;
    
    case '+44': // UK
      if (number.length >= 10) {
        return number.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
      } else if (number.length >= 7) {
        return number.replace(/(\d{4})(\d{0,3})/, '$1 $2');
      }
      return number;
    
    default:
      if (number.length >= 7) {
        return number.replace(/(\d{3})(\d{3})(\d+)/, '$1 $2 $3');
      } else if (number.length >= 4) {
        return number.replace(/(\d{3})(\d+)/, '$1 $2');
      }
      return number;
  }
}

// Initialize phone input functionality
document.addEventListener('DOMContentLoaded', function() {
  const countrySelect = document.getElementById('countryCode');
  const phoneInput = document.getElementById('phone');
  const contactForm = document.getElementById('contactForm');
  
  function updatePhonePlaceholder() {
    const countryData = countrySelect.options[countrySelect.selectedIndex].dataset.country;
    const placeholders = {
      'US': '(555) 123-4567',
      'CA': '(555) 123-4567',
      'BI': '7XXXXXXXX',
      'GB': '20 7946 0958',
      'FR': '1 42 86 83 26',
      'DE': '30 12345678',
      'AU': '2 1234 5678'
    };
    phoneInput.placeholder = placeholders[countryData] || 'XXXXXXXXX';
  }
  
  phoneInput.addEventListener('input', function(e) {
    const formatted = formatPhoneNumber(e.target.value, countrySelect.value);
    if (formatted !== e.target.value) {
      const cursorPosition = e.target.selectionStart;
      e.target.value = formatted;
      e.target.setSelectionRange(cursorPosition, cursorPosition);
    }
  });
  
  countrySelect.addEventListener('change', function() {
    updatePhonePlaceholder();
    if (phoneInput.value) {
      phoneInput.value = formatPhoneNumber(phoneInput.value, countrySelect.value);
    }
  });
  
  updatePhonePlaceholder();

  // Form submission handler
  contactForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    const submitBtn = document.getElementById('submitBtn');
    
    clearFieldErrors();
    hideMessages();
    showLoading(submitBtn);

    try {
      const formData = new FormData(contactForm);
      const data = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        subject: formData.get('subject'),
        message: formData.get('message'),
        attachment: formData.get('attachment')
      };

      if (!validateForm(data)) {
        hideLoading(submitBtn);
        return;
      }

      const recaptchaResponse = grecaptcha.getResponse();
      if (!recaptchaResponse) {
        showFieldError('recaptchaError', 'Please complete the reCAPTCHA verification.');
        hideLoading(submitBtn);
        return;
      }

      const response = await fetch('http://localhost:5000/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          subject: data.subject,
          message: data.message,
          phone: data.phone ? `${countrySelect.value} ${data.phone}` : null
        })
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const result = await response.json();
      console.log('Submission successful:', result);
      
      showSuccessMessage();
      contactForm.reset();
      grecaptcha.reset();
      updatePhonePlaceholder();
      hideLoading(submitBtn);

    } catch (error) {
      console.error('Submission failed:', error);
      showErrorMessage(error.message || 'Failed to send message. Please try again.');
      hideLoading(submitBtn);
    }
  });

  // Country search functionality
  const countryOptions = Array.from(countrySelect.options);
  countrySelect.addEventListener('keydown', function(e) {
    if (e.key.length === 1) {
      const searchTerm = e.key.toLowerCase();
      const matchingOption = countryOptions.find(option => 
        option.text.toLowerCase().includes(searchTerm)
      );
      if (matchingOption) {
        countrySelect.value = matchingOption.value;
        updatePhonePlaceholder();
      }
    }
  });
});

// Validation functions
function validateForm(data) {
  let isValid = true;
  if (!data.name?.trim() || data.name.trim().length < 2) {
    showFieldError('nameError', 'Please enter a valid name (minimum 2 characters).');
    isValid = false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    showFieldError('emailError', 'Please enter a valid email address.');
    isValid = false;
  }
  if (data.phone && data.phone.replace(/\D/g, '').length < 7) {
    showFieldError('phoneError', 'Please enter a valid phone number.');
    isValid = false;
  }
  if (!data.subject) {
    showFieldError('subjectError', 'Please select a subject.');
    isValid = false;
  }
  if (!data.message?.trim() || data.message.trim().length < 10) {
    showFieldError('messageError', 'Please enter a message (minimum 10 characters).');
    isValid = false;
  }
  return isValid;
}

// UI functions
function showFieldError(errorId, message) {
  const errorElement = document.getElementById(errorId);
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.style.display = 'block';
  }
}

function clearFieldErrors() {
  document.querySelectorAll('.field-error').forEach(el => {
    el.textContent = '';
    el.style.display = 'none';
  });
}

function showSuccessMessage() {
  const successMessage = document.getElementById('successMessage');
  successMessage.classList.remove('hidden');
  successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function showErrorMessage(message) {
  const errorMessage = document.getElementById('errorMessage');
  document.getElementById('errorText').textContent = message;
  errorMessage.classList.remove('hidden');
  errorMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function hideMessages() {
  document.getElementById('successMessage').classList.add('hidden');
  document.getElementById('errorMessage').classList.add('hidden');
}

// Loading states
function showLoading(button) {
  button.innerHTML = '<i class="fas fa-spinner fa-spin submit-icon"></i>Sending...';
  button.disabled = true;
}

function hideLoading(button) {
  button.innerHTML = '<i class="fas fa-paper-plane submit-icon"></i>Send Message';
  button.disabled = false;
}

// File handling
document.addEventListener('DOMContentLoaded', function() {
  const fileInput = document.getElementById('attachment');
  if (!fileInput) return;

  const fileInputLabel = document.querySelector('.file-input-label');
  const fileInputText = document.querySelector('.file-input-text');
  
  fileInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    fileInputText.textContent = file ? file.name : 'Choose file or drag here';
    fileInputLabel.classList.toggle('has-file', !!file);
  });

  fileInputLabel.addEventListener('dragover', e => e.preventDefault());
  fileInputLabel.addEventListener('dragleave', e => e.preventDefault());
  fileInputLabel.addEventListener('drop', e => {
    e.preventDefault();
    fileInput.files = e.dataTransfer.files;
    fileInput.dispatchEvent(new Event('change'));
  });
});

// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Input effects
document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.form-input, .form-textarea, .country-select, .phone-input').forEach(input => {
    input.addEventListener('focus', () => input.style.transform = 'scale(1.02)');
    input.addEventListener('blur', () => input.style.transform = 'scale(1)');
  });
});
