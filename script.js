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
  // Remove all non-numeric characters
  let number = input.replace(/\D/g, '');
  
  // Apply basic formatting based on country code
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
      // Generic formatting for other countries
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
  
  // Update phone input placeholder based on selected country
  function updatePhonePlaceholder() {
    const selectedCountry = countrySelect.value;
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
  
  // Format phone number as user types
  phoneInput.addEventListener('input', function(e) {
    const countryCode = countrySelect.value;
    const formatted = formatPhoneNumber(e.target.value, countryCode);
    
    // Only update if the formatted version is different to avoid cursor jumping
    if (formatted !== e.target.value) {
      const cursorPosition = e.target.selectionStart;
      e.target.value = formatted;
      
      // Restore cursor position (approximate)
      e.target.setSelectionRange(cursorPosition, cursorPosition);
    }
  });
  
  // Update placeholder when country changes
  countrySelect.addEventListener('change', function() {
    updatePhonePlaceholder();
    
    // Reformat existing phone number for new country
    if (phoneInput.value) {
      const formatted = formatPhoneNumber(phoneInput.value, countrySelect.value);
      phoneInput.value = formatted;
    }
  });
  
  // Initialize placeholder
  updatePhonePlaceholder();
  
  // Form submission with enhanced validation
  contactForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Clear previous errors
    clearFieldErrors();
    hideMessages();
    
    // Get form data
    const formData = new FormData(contactForm);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      subject: formData.get('subject'),
      message: formData.get('message'),
      attachment: formData.get('attachment')
    };
    
    // Validate form
    if (!validateForm(data)) {
      return;
    }
    
    // Check reCAPTCHA
    const recaptchaResponse = grecaptcha.getResponse();
    if (!recaptchaResponse) {
      showFieldError('recaptchaError', 'Please complete the reCAPTCHA verification.');
      return;
    }
    
    // Show loading state
    const submitBtn = document.getElementById('submitBtn');
    showLoading(submitBtn);
    
    // Simulate form submission (replace with actual API call)
    setTimeout(() => {
      try {
        // Add country code to phone if provided
        if (data.phone) {
          data.phone = countrySelect.value + ' ' + data.phone;
        }
        
        // In a real application, you would send the data to your server here
        console.log('Form data:', data);
        
        // Show success message
        showSuccessMessage();
        
        // Reset form
        contactForm.reset();
        grecaptcha.reset();
        updatePhonePlaceholder();
        
        // Hide loading state
        hideLoading(submitBtn);
        
      } catch (error) {
        showErrorMessage('Failed to send message. Please try again.');
        hideLoading(submitBtn);
      }
    }, 2000);
  });
  
  // Add country search functionality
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

// Add smooth scrolling for better UX
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// Add form field focus effects
document.addEventListener('DOMContentLoaded', function() {
  const formInputs = document.querySelectorAll('.form-input, .form-textarea, .country-select, .phone-input');
  
  formInputs.forEach(input => {
    input.addEventListener('focus', function() {
      this.style.transform = 'scale(1.02)';
    });
    
    input.addEventListener('blur', function() {
      this.style.transform = 'scale(1)';
    });
  });
});

// Form validation functions
function validateForm(data) {
  let isValid = true;
  
  // Name validation
  if (!data.name || data.name.trim().length < 2) {
    showFieldError('nameError', 'Please enter a valid name (minimum 2 characters).');
    isValid = false;
  }
  
  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.email || !emailRegex.test(data.email)) {
    showFieldError('emailError', 'Please enter a valid email address.');
    isValid = false;
  }
  
  // Phone validation (optional but if provided, should be valid)
  if (data.phone && data.phone.replace(/\D/g, '').length < 7) {
    showFieldError('phoneError', 'Please enter a valid phone number.');
    isValid = false;
  }
  
  // Subject validation
  if (!data.subject) {
    showFieldError('subjectError', 'Please select a subject.');
    isValid = false;
  }
  
  // Message validation
  if (!data.message || data.message.trim().length < 10) {
    showFieldError('messageError', 'Please enter a message (minimum 10 characters).');
    isValid = false;
  }
  
  // File validation (if attachment provided)
  const fileInput = document.getElementById('attachment');
  if (fileInput.files.length > 0) {
    const file = fileInput.files[0];
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    
    if (file.size > maxSize) {
      showFieldError('attachmentError', 'File size must be less than 10MB.');
      isValid = false;
    }
    
    if (!allowedTypes.includes(file.type)) {
      showFieldError('attachmentError', 'Please upload a valid file type (Image, PDF, or DOC).');
      isValid = false;
    }
  }
  
  return isValid;
}

function showFieldError(errorId, message) {
  const errorElement = document.getElementById(errorId);
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.style.display = 'block';
  }
}

function clearFieldErrors() {
  const errorElements = document.querySelectorAll('.field-error');
  errorElements.forEach(element => {
    element.textContent = '';
    element.style.display = 'none';
  });
}

function showSuccessMessage() {
  const successMessage = document.getElementById('successMessage');
  successMessage.classList.remove('hidden');
  successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function showErrorMessage(message = 'There was a problem submitting the form. Please try again.') {
  const errorMessage = document.getElementById('errorMessage');
  const errorText = document.getElementById('errorText');
  errorText.textContent = message;
  errorMessage.classList.remove('hidden');
  errorMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function hideMessages() {
  document.getElementById('successMessage').classList.add('hidden');
  document.getElementById('errorMessage').classList.add('hidden');
}

// Loading state functions
function showLoading(button) {
  button.innerHTML = '<i class="fas fa-spinner fa-spin submit-icon"></i>Sending...';
  button.disabled = true;
}

function hideLoading(button) {
  button.innerHTML = '<i class="fas fa-paper-plane submit-icon"></i>Send Message';
  button.disabled = false;
}

// File input functionality
document.addEventListener('DOMContentLoaded', function() {
  const fileInput = document.getElementById('attachment');
  const fileInputLabel = document.querySelector('.file-input-label');
  const fileInputText = document.querySelector('.file-input-text');
  
  if (fileInput && fileInputLabel && fileInputText) {
    fileInput.addEventListener('change', function(e) {
      const file = e.target.files[0];
      if (file) {
        fileInputText.textContent = file.name;
        fileInputLabel.classList.add('has-file');
      } else {
        fileInputText.textContent = 'Choose file or drag here';
        fileInputLabel.classList.remove('has-file');
      }
    });
    
    // Drag and drop functionality
    fileInputLabel.addEventListener('dragover', function(e) {
      e.preventDefault();
      fileInputLabel.classList.add('drag-over');
    });
    
    fileInputLabel.addEventListener('dragleave', function(e) {
      e.preventDefault();
      fileInputLabel.classList.remove('drag-over');
    });
    
    fileInputLabel.addEventListener('drop', function(e) {
      e.preventDefault();
      fileInputLabel.classList.remove('drag-over');
      
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        fileInput.files = files;
        fileInputText.textContent = files[0].name;
        fileInputLabel.classList.add('has-file');
      }
    });
  }
});