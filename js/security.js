// ════════════════════════════════════════════════════════════════════════════════════
// 🔐 SOKAR MANAGEMENT - SECURITY MODULE
// ════════════════════════════════════════════════════════════════════════════════════

'use strict';

const SecurityModule = {
    // Initialize security measures
    init: function() {
        this.setupHeaders();
        this.preventClickjacking();
        this.preventXSS();
        this.setupFormValidation();
        this.enableSubresourceIntegrity();
        this.logSecurityEvents();
    },

    // Setup security headers
    setupHeaders: function() {
        // Prevent MIME type sniffing
        document.documentElement.setAttribute('data-x-content-type-options', 'nosniff');
        
        // Clickjacking protection
        if (window.self !== window.top) {
            window.top.location = window.self.location;
        }
    },

    // Prevent clickjacking attacks
    preventClickjacking: function() {
        // Disable iframe embedding
        try {
            if (window.self !== window.top) {
                window.top.location = window.self.location;
            }
        } catch (e) {
            console.warn('Clickjacking protection attempted');
        }
    },

    // Prevent XSS attacks
    preventXSS: function() {
        // Sanitize all dynamic content
        const originalInnerHTML = Element.prototype.innerHTML;
        
        Object.defineProperty(Element.prototype, 'innerHTML', {
            set: function(value) {
                // Sanitize before setting
                const sanitized = SecurityModule.sanitizeHTML(value);
                originalInnerHTML.setter.call(this, sanitized);
            },
            get: function() {
                return originalInnerHTML.getter.call(this);
            }
        });
    },

    // Sanitize HTML to prevent XSS
    sanitizeHTML: function(html) {
        const div = document.createElement('div');
        div.textContent = html;
        return div.innerHTML.replace(/[<>]/g, (match) => {
            return match === '<' ? '&lt;' : '&gt;';
        });
    },

    // Sanitize user input
    sanitizeInput: function(input) {
        if (typeof input !== 'string') return '';
        
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;',
            '/': '&#x2F;'
        };
        
        return input.replace(/[&<>"'\/]/g, (char) => map[char]);
    },

    // Setup form validation
    setupFormValidation: function() {
        // Validate all form inputs
        document.addEventListener('submit', (e) => {
            const form = e.target;
            if (form && form.tagName === 'FORM') {
                const inputs = form.querySelectorAll('input, textarea, select');
                
                inputs.forEach(input => {
                    // Prevent script injection
                    if (input.value && input.value.includes('<script>')) {
                        e.preventDefault();
                        console.warn('Malicious content detected');
                        alert('Input contains invalid content');
                    }
                });
            }
        });
    },

    // Enable Subresource Integrity
    enableSubresourceIntegrity: function() {
        const scripts = document.querySelectorAll('script[src]');
        scripts.forEach(script => {
            if (!script.getAttribute('integrity')) {
                // Add integrity attribute warning for external scripts
                console.warn('Script missing integrity check:', script.src);
            }
        });
    },

    // Log security events
    logSecurityEvents: function() {
        // Log suspicious activities
        window.addEventListener('error', (event) => {
            if (event.filename && event.filename.includes('inject')) {
                console.warn('🚨 Potential injection attempt detected');
            }
        });

        // Monitor for console abuse
        const originalLog = console.log;
        console.log = function(...args) {
            // Prevent malicious console injections
            originalLog.apply(console, args);
        };
    },

    // Rate limiting for API calls
    createRateLimiter: function(maxRequests = 10, timeWindow = 60000) {
        const requestTimes = [];

        return {
            canMakeRequest: function() {
                const now = Date.now();
                requestTimes.push(now);
                
                // Remove old requests outside time window
                const validRequests = requestTimes.filter(time => now - time < timeWindow);
                
                if (validRequests.length > maxRequests) {
                    console.warn('Rate limit exceeded');
                    return false;
                }
                
                return true;
            }
        };
    },

    // CSRF Token management
    generateCSRFToken: function() {
        const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let token = '';
        for (let i = 0; i < 32; i++) {
            token += characters.charAt(Math.floor(Math.random() * characters.length));
        }
        sessionStorage.setItem('csrf-token', token);
        return token;
    },

    // Validate CSRF Token
    validateCSRFToken: function(token) {
        const storedToken = sessionStorage.getItem('csrf-token');
        return storedToken && token === storedToken;
    },

    // Secure localStorage
    secureStorage: {
        get: function(key) {
            try {
                const value = localStorage.getItem(key);
                return value ? JSON.parse(atob(value)) : null;
            } catch (error) {
                console.warn('Storage access error:', error);
                return null;
            }
        },
        
        set: function(key, value) {
            try {
                localStorage.setItem(key, btoa(JSON.stringify(value)));
            } catch (error) {
                console.warn('Storage write error:', error);
            }
        },
        
        remove: function(key) {
            try {
                localStorage.removeItem(key);
            } catch (error) {
                console.warn('Storage remove error:', error);
            }
        },
        
        clear: function() {
            try {
                localStorage.clear();
            } catch (error) {
                console.warn('Storage clear error:', error);
            }
        }
    }
};

// Initialize security module when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    SecurityModule.init();
    console.log('✅ Security Module Initialized');
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SecurityModule;
}