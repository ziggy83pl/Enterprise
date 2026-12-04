// Zmienna globalna dla PWA
let deferredPrompt;
const appVersion = (typeof self !== 'undefined' && self.APP_VERSION) ? self.APP_VERSION : '0.0.0';
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const installBtn = document.getElementById('install-btn');
    if (installBtn) installBtn.style.display = 'inline-block';
});

document.addEventListener('click', function (e) {
    const anchor = e.target.closest('a[href^="#"]');
    if (anchor) {
        e.preventDefault();
        const targetId = anchor.getAttribute('href');
        const targetElement = targetId && targetId !== '#' ? document.querySelector(targetId) : null;
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' });
            
            // Zamknij menu mobilne po kliknięciu (Fix z Twojego kodu)
            const navLinks = document.querySelector('.nav-links');
            if (navLinks && navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                const menuToggle = document.getElementById('menu-toggle');
                if (menuToggle) menuToggle.textContent = '☰';
            }
        }
    }
});

// Obsługa przycisku "Powrót do góry"
const scrollTopBtn = document.getElementById("scrollTopBtn");
const nav = document.querySelector('nav');

let isScrolling = false;
window.addEventListener('scroll', () => {
    if (!isScrolling) {
        window.requestAnimationFrame(() => {
            scrollTopBtn.classList.toggle('visible', window.scrollY > 300);
            nav.classList.toggle('scrolled', window.scrollY > 50);
            isScrolling = false;
        });
        isScrolling = true;
    }
});

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Animacja pojawiania się elementów (Fade-in)
const observerOptions = {
    threshold: 0.1
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.fade-in-section').forEach(section => {
    observer.observe(section);
});

// --- 1. Formularz Kontaktowy (Wersja Uniwersalna) ---
const contactForm = document.getElementById('contact-form');
const contactWrapper = document.querySelector('.contact-form-wrapper') || contactForm;

if (contactForm) {
    localStorage.removeItem('contactFormData');

    // Formatowanie telefonu (Automatyczne spacje)
    const phoneInput = contactForm.querySelector('input[name="telefon"]');
    phoneInput?.addEventListener('input', (e) => {
        let num = e.target.value.replace(/\D/g, '').substring(0, 9);
        if (num.length > 6) e.target.value = `${num.slice(0, 3)} ${num.slice(3, 6)} ${num.slice(6)}`;
        else if (num.length > 3) e.target.value = `${num.slice(0, 3)} ${num.slice(3)}`;
        else e.target.value = num;
    });

        // Wysyłka formularza
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // Funkcja pomocnicza do animacji błędu
        const triggerShake = (element) => {
            element.classList.add('shake-animation');
            setTimeout(() => element.classList.remove('shake-animation'), 500);
            element.focus();
        };
        
        // Walidacja telefonu (dokładnie 9 cyfr)
        const purePhone = phoneInput.value.replace(/\D/g, '');
        if (purePhone.length !== 9) {
            triggerShake(phoneInput);
            alert("Numer telefonu musi składać się dokładnie z 9 cyfr.");
            return;
        }

        // Walidacja Email
        const emailInput = contactForm.querySelector('input[name="email"]');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.value)) {
            triggerShake(emailInput);
            alert("Proszę podać poprawny adres email.");
            return;
        }

        const btn = contactForm.querySelector('button');
        const originalBtnText = btn.innerText;
        btn.innerText = 'Wysyłanie...';
        btn.disabled = true;

        fetch("https://formsubmit.co/ajax/zbyszekszczesny83@gmail.com", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.fromEntries(new FormData(contactForm)))
        })
        .then(res => {
            if (res.ok) {
                // Ukrywamy formularz i pokazujemy sukces
                const originalContent = Array.from(contactWrapper.children);
                originalContent.forEach(child => child.style.display = 'none');

                const successDiv = document.createElement('div');
                successDiv.className = 'form-success';
                successDiv.innerHTML = `
                    <div style="text-align: center; padding: 20px;">
                        <h3 style="color: var(--accent);">✓ Dziękujemy!</h3>
                        <p>Wiadomość została wysłana pomyślnie.</p>
                        <button type="button" id="reset-form-btn" class="btn-main" style="margin-top: 20px;">Wyślij kolejną wiadomość</button>
                    </div>
                `;
                contactWrapper.appendChild(successDiv);

                // E. Przywracanie formularza (Wyślij kolejną wiadomość)
                document.getElementById('reset-form-btn').addEventListener('click', () => {
                    successDiv.remove();
                    originalContent.forEach(child => child.style.display = '');
                    contactForm.reset();
                    btn.innerText = originalBtnText;
                    btn.disabled = false;
                });

            } else {
                throw new Error();
            }
        })
        .catch(() => {
            alert("Błąd wysyłki. Spróbuj ponownie.");
            btn.innerText = originalBtnText;
            btn.disabled = false;
        });
    });
}

// 1b. Wybór pakietu -> uzupełnienie wiadomości w formularzu kontaktowym
document.querySelectorAll('[data-plan]').forEach(a => a.addEventListener('click', () => {
    const msg = document.querySelector('#contact-form textarea[name="wiadomosc"]');
    if (msg) msg.value = `Dzień dobry, interesuje mnie pakiet opieki ${a.dataset.plan}. Adres mojej strony: `;
}));

// 1c. Formularz darmowego audytu
const auditForm = document.getElementById('audit-form');
auditForm?.addEventListener('submit', e => {
    e.preventDefault();
    const btn = auditForm.querySelector('button');
    btn.disabled = true;
    btn.innerText = 'Wysyłanie...';
    fetch("https://formsubmit.co/ajax/zbyszekszczesny83@gmail.com", {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(auditForm)))
    })
    .then(res => {
        if (!res.ok) throw new Error();
        auditForm.innerHTML = '<div class="form-success" style="text-align:center;padding:20px;"><h3 style="color: var(--accent);">✓ Dziękuję!</h3><p>Wyniki audytu wyślę na podany email w ciągu 24 godzin roboczych.</p></div>';
    })
    .catch(() => {
        alert("Błąd wysyłki. Spróbuj ponownie.");
        btn.disabled = false;
        btn.innerText = 'Chcę darmowy audyt';
    });
});

// 2. Przycisk udostępniania
document.querySelectorAll('.share-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
        if (navigator.share) navigator.share({ title: document.title, url: window.location.href }).catch(console.error);
        else navigator.clipboard.writeText(window.location.href).then(() => alert('Link skopiowany!')).catch(() => alert('Błąd kopiowania'));
    });
});

// 3. Obsługa Dark Mode (Ciemny motyw)
const themeToggle = document.getElementById('theme-toggle');
const htmlElement = document.documentElement;

// Sprawdź zapisany motyw lub preferencje systemowe
const savedTheme = localStorage.getItem('theme');
const currentTheme = savedTheme || 'dark'; // Domyślnie ciemny (Dark Mode First)

if (currentTheme === 'dark') {
    htmlElement.setAttribute('data-theme', 'dark');
    themeToggle.textContent = '☀️';
}

themeToggle.addEventListener('click', () => {
    const isDark = htmlElement.getAttribute('data-theme') === 'dark';
    const newTheme = isDark ? 'light' : 'dark';
    
    htmlElement.setAttribute('data-theme', newTheme);
    themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
    localStorage.setItem('theme', newTheme);
});

// 4. Obsługa Menu Hamburger (Mobile)
const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.querySelector('.nav-links');

menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    // Zmiana ikony hamburgera na X i odwrotnie
    menuToggle.textContent = navLinks.classList.contains('active') ? '✕' : '☰';
});

// 5. Efekt pisania na maszynie (Typewriter) dla nagłówka H1
let typewriterTimeout;

function runTypewriter(text) {
    const heroHeader = document.querySelector('.hero-content h1');
    if (!heroHeader) return;

    clearTimeout(typewriterTimeout); // Zatrzymaj poprzednią animację
    heroHeader.textContent = ''; // Wyczyść tekst, aby uniknąć duplikatów

    if (prefersReducedMotion) {
        heroHeader.textContent = text;
        return;
    }
    
    let charIndex = 0;
    function type() {
        if (charIndex < text.length) {
            heroHeader.textContent += text.charAt(charIndex);
            charIndex++;
            typewriterTimeout = setTimeout(type, 80);
        }
    }
    type();
}

// 6. Liczniki (Counters) - Animacja odliczania
const statsSection = document.querySelector('.stats');
if (statsSection) {
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            const counters = statsSection.querySelectorAll('.stat-number');
            counters.forEach(counter => {
                const target = +counter.getAttribute('data-target');
                const suffix = counter.getAttribute('data-suffix') || '';
                const duration = 2000; // Czas trwania animacji w ms
                const increment = target / (duration / 16); // Przybliżenie dla 60fps

                let current = 0;
                const updateCounter = () => {
                    current += increment;
                    if (current < target) {
                        counter.innerText = Math.ceil(current) + suffix;
                        requestAnimationFrame(updateCounter);
                    } else {
                        counter.innerText = target + suffix;
                    }
                };
                updateCounter();
            });
            observer.unobserve(statsSection); // Uruchom tylko raz
        }
    }, { threshold: 0.5 });

    observer.observe(statsSection);
}

// 7. Cookie Banner (Polityka Prywatności)
const cookieBanner = document.getElementById('cookie-banner');
const acceptCookiesBtn = document.getElementById('accept-cookies');
const GA_MEASUREMENT_ID = 'G-ET7CBLPFML';

function loadAnalytics() {
    if (window.gtag || document.querySelector(`script[src*="${GA_MEASUREMENT_ID}"]`)) return;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
        window.dataLayer.push(arguments);
    };

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);

    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID, { anonymize_ip: true });
}

if (!localStorage.getItem('cookiesAccepted')) {
    setTimeout(() => cookieBanner?.classList.add('show'), 1000); // Pokaż po 1s
} else {
    loadAnalytics();
}

acceptCookiesBtn?.addEventListener('click', () => {
    localStorage.setItem('cookiesAccepted', 'true');
    cookieBanner?.classList.remove('show');
    loadAnalytics();
});

// 9. Favicon Animation (Loader)
const faviconLink = document.querySelector("link[rel~='icon']");
if (faviconLink && !prefersReducedMotion) {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    let angle = 0;
    let intervalId;

    function drawFavicon() {
        ctx.fillStyle = '#10b981';
        ctx.fillRect(0, 0, 32, 32);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('E', 16, 17);

        ctx.beginPath();
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.arc(16, 16, 13, angle, angle + Math.PI / 2);
        ctx.stroke();

        angle += 0.4;
        faviconLink.href = canvas.toDataURL('image/png');
    }

    intervalId = setInterval(drawFavicon, 100);

    window.addEventListener('load', () => {
        setTimeout(() => {
            clearInterval(intervalId);
            ctx.fillStyle = '#10b981';
            ctx.fillRect(0, 0, 32, 32);
            ctx.fillStyle = '#ffffff';
            ctx.fillText('E', 16, 17);
            faviconLink.href = canvas.toDataURL('image/png');
        }, 1500);
    });
}

// 10. Tłumaczenia (PL / EN)
const translations = {
    pl: {
        hero_title: "Masz już stronę? Pomogę Ci lepiej ją wykorzystać.",
        hero_desc: "Modernizuję, aktualizuję i rozwijam strony małych firm. Ty skupiasz się na pracy — ja pomagam zadbać o Twoją obecność w sieci.",
        hero_btn: "Zamów darmowy audyt strony",
        about_title: "Dlaczego ja?",
        about_desc: "Pomagam małym firmom, które mają już stronę, ale brakuje im czasu na jej aktualizację i rozwój. Sprawdzam, co warto poprawić, tłumaczę możliwości prostym językiem i zajmuję się uzgodnionymi zmianami. Nowe strony również wykonuję — jako uzupełnienie oferty.",
        stats_projects: "Zrealizowanych Projektów",
        stats_exp: "Lata Doświadczenia",
        stats_clients: "Zadowolonych Klientów",
        portfolio_title: "Wspieramy i współpracujemy z innymi firmami",
        contact_title: "Opowiedz mi o swojej stronie",
        contact_desc: "Napisz, co chcesz poprawić lub z czym masz problem. Sprawdzę stronę i podpowiem możliwe rozwiązania.",
        location: "Lokalizacja",
        remote: "Zdalnie",
        form_name: "Twoje imię",
        form_phone: "Twój telefon",
        form_email: "Twój email",
        form_msg: "Treść wiadomości",
        form_btn: "Wyślij wiadomość"
    },
    en: {
        hero_title: "Already have a website? Make it work better for your business.",
        hero_desc: "I update, improve, and maintain small-business websites. Focus on running your business while I help take care of your online presence.",
        hero_btn: "Get a free website audit",
        about_title: "Why me?",
        about_desc: "I help small businesses that already have a website but don't have time to update and improve it. I identify useful changes, explain them in plain language, and take care of the agreed work. New websites are still available as an additional service.",
        stats_projects: "Completed Projects",
        stats_exp: "Years of Experience",
        stats_clients: "Satisfied Clients",
        portfolio_title: "We support and cooperate with other companies",
        contact_title: "Tell me about your website",
        contact_desc: "Tell me what you would like to improve or what is not working. I will review your website and suggest possible solutions.",
        location: "Location",
        remote: "Remote",
        form_name: "Your name",
        form_phone: "Your phone",
        form_email: "Your email",
        form_msg: "Message content",
        form_btn: "Send message"
    }
};

const langToggle = document.getElementById('lang-toggle');
let currentLang = localStorage.getItem('lang') || 'pl';

function setLanguage(lang) {
    const elements = document.querySelectorAll('[data-lang]');
    elements.forEach(el => {
        const key = el.getAttribute('data-lang');
        if (translations[lang][key]) {
            if (key === 'hero_title') {
                runTypewriter(translations[lang][key]);
            } else {
                el.textContent = translations[lang][key];
            }
        }
    });

    // Obsługa placeholderów w formularzu
    const placeholders = document.querySelectorAll('[data-lang-placeholder]');
    placeholders.forEach(el => {
        const key = el.getAttribute('data-lang-placeholder');
        if (translations[lang][key]) {
            el.placeholder = translations[lang][key];
        }
    });

    // Zmiana przycisku
    langToggle.textContent = lang === 'pl' ? '🇺🇸 EN' : '🇵🇱 PL';
    localStorage.setItem('lang', lang);
    currentLang = lang;
}

// Inicjalizacja języka
setLanguage(currentLang);

langToggle.addEventListener('click', () => {
    setLanguage(currentLang === 'pl' ? 'en' : 'pl');
});

// 13. Rejestracja Service Workera (PWA)
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./service-worker.js')
        .then(registration => {
            registration.update();

            const showUpdateBanner = (versionText) => {
                let banner = document.getElementById('update-banner');
                if (!banner) {
                    banner = document.createElement('div');
                    banner.id = 'update-banner';
                    banner.className = 'update-banner';
                    banner.innerHTML = `
                        <div class="update-text"></div>
                        <button type="button" class="update-btn">Zaktualizuj teraz</button>
                    `;
                    document.body.appendChild(banner);
                }

                const textEl = banner.querySelector('.update-text');
                textEl.textContent = `Dostępna nowa wersja ${versionText}.`;
                banner.classList.add('show');

                const btn = banner.querySelector('.update-btn');
                btn.onclick = () => {
                    if (registration.waiting) {
                        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
                    }
                };
            };

            if (registration.waiting && navigator.serviceWorker.controller) {
                showUpdateBanner(appVersion);
            }

            registration.addEventListener('updatefound', () => {
                const newWorker = registration.installing;
                if (!newWorker) return;

                newWorker.addEventListener('statechange', () => {
                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        showUpdateBanner(appVersion);
                    }
                });
            });
        })
        .catch(() => {});

    navigator.serviceWorker.addEventListener('controllerchange', () => {
        window.location.reload();
    });
}

// Obsługa kliknięcia w przycisk instalacji
const installBtn = document.getElementById('install-btn');
if (installBtn) {
    installBtn.addEventListener('click', () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then((choiceResult) => {
                deferredPrompt = null;
            });
        }
    });
}

// 14. Efekt Lupy w Stopce (Footer Magnifier)
const versionText = document.getElementById('version-text');
if (versionText) {
    const text = appVersion ? `pro.v${appVersion} | Enterprise` : versionText.innerText;
    versionText.innerText = text;
    // Rozbijamy tekst na litery, zachowując spacje jako &nbsp;
    versionText.innerHTML = text.split('').map(char => {
        return char === ' ' ? '<span style="display:inline">&nbsp;</span>' : `<span>${char}</span>`;
    }).join('');
    
    const spans = versionText.querySelectorAll('span');
    let isAnimating = false;

    const runMagnifyAnimation = () => {
        if (prefersReducedMotion) return;
        if (isAnimating) return;
        isAnimating = true;
        
        spans.forEach((span, index) => {
            setTimeout(() => {
                span.classList.add('magnified');
                setTimeout(() => span.classList.remove('magnified'), 150); // Czas trwania powiększenia jednej litery
                
                if (index === spans.length - 1) isAnimating = false;
            }, index * 70); // Prędkość fali (im mniej, tym szybciej)
        });
    };

    // Uruchamiaj animację co jakiś czas, gdy stopka jest widoczna
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            runMagnifyAnimation(); // Uruchom raz na start
            const interval = setInterval(() => {
                // Sprawdź czy element nadal jest w viewport (zabezpieczenie)
                if (entries[0].target.getBoundingClientRect().top < window.innerHeight) {
                    runMagnifyAnimation();
                }
            }, 5000); // Powtarzaj co 4 sekundy
            versionText.dataset.intervalId = interval;
        } else {
            clearInterval(versionText.dataset.intervalId);
        }
    }, { threshold: 0.5 });
    
    observer.observe(versionText);
}

// 15. Logika Interaktywnego Kalkulatora Wyceny
const calcTypeInputs = document.querySelectorAll('input[name="calc-type"]');
const calcAddonInputs = document.querySelectorAll('.calc-addon');
const calcTotalPriceEl = document.getElementById('calc-total-price');
const calcApplyBtn = document.getElementById('calc-apply-btn');

function updateCalculatorTotal() {
    let total = 0;
    let selectedTypeName = '';

    calcTypeInputs.forEach(input => {
        const label = input.closest('.calc-radio-label');
        if (input.checked) {
            total += parseInt(input.value, 10);
            selectedTypeName = input.getAttribute('data-name');
            if (label) label.classList.add('active');
        } else {
            if (label) label.classList.remove('active');
        }
    });

    const selectedAddons = [];
    calcAddonInputs.forEach(input => {
        if (input.checked) {
            total += parseInt(input.value, 10);
            selectedAddons.push(input.getAttribute('data-name'));
        }
    });

    if (calcTotalPriceEl) {
        calcTotalPriceEl.textContent = `${total} zł`;
    }

    return { total, selectedTypeName, selectedAddons };
}

if (calcTypeInputs.length > 0) {
    calcTypeInputs.forEach(input => input.addEventListener('change', updateCalculatorTotal));
    calcAddonInputs.forEach(input => input.addEventListener('change', updateCalculatorTotal));

    if (calcApplyBtn) {
        calcApplyBtn.addEventListener('click', () => {
            const { total, selectedTypeName, selectedAddons } = updateCalculatorTotal();
            const messageTextarea = document.querySelector('textarea[name="wiadomosc"]');
            
            let messageContent = `Dzień dobry, interesuje mnie wycena i realizacja:\n- ${selectedTypeName}`;
            if (selectedAddons.length > 0) {
                messageContent += `\n- Dodatki: ${selectedAddons.join(', ')}`;
            }
            messageContent += `\n- Wycena z kalkulatora: ~${total} zł`;

            if (messageTextarea) {
                messageTextarea.value = messageContent;
                messageTextarea.focus();
            }

            const contactSection = document.getElementById('kontakt');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }
}

// 16. Obsługa Modala Polityki Prywatności
const privacyModal = document.getElementById('privacy-modal');
const privacyCloseBtn = document.getElementById('privacy-modal-close');
const privacyOverlay = privacyModal ? privacyModal.querySelector('.privacy-modal-overlay') : null;

function openPrivacyModal(e) {
    if (e) e.preventDefault();
    if (privacyModal) {
        privacyModal.classList.add('open');
        privacyModal.setAttribute('aria-hidden', 'false');
    }
}

function closePrivacyModal() {
    if (privacyModal) {
        privacyModal.classList.remove('open');
        privacyModal.setAttribute('aria-hidden', 'true');
    }
}

document.querySelectorAll('a[href="privacy.html"]').forEach(link => {
    link.addEventListener('click', (e) => {
        if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
            openPrivacyModal(e);
        }
    });
});

if (privacyCloseBtn) privacyCloseBtn.addEventListener('click', closePrivacyModal);
if (privacyOverlay) privacyOverlay.addEventListener('click', closePrivacyModal);
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && privacyModal && privacyModal.classList.contains('open')) {
        closePrivacyModal();
    }
});

// 17. Obsługa Horyzontalnego Slidera Opinii
const testimTrack = document.getElementById('testimonials-track');
const testimPrev = document.getElementById('testim-prev');
const testimNext = document.getElementById('testim-next');

if (testimTrack && testimPrev && testimNext) {
    const cardStep = 360;
    const autoScrollDelay = 4500;
    const resumeDelay = 2500;
    let autoScrollTimer;
    let resumeTimer;
    let isMouseOver = false;
    let isPointerDown = false;

    function advanceTestimonials() {
        if (testimTrack.scrollLeft + testimTrack.clientWidth >= testimTrack.scrollWidth - 15) {
            testimTrack.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
            testimTrack.scrollBy({ left: cardStep, behavior: 'smooth' });
        }
    }

    function scheduleAutoScroll(delay = autoScrollDelay) {
        clearTimeout(autoScrollTimer);
        autoScrollTimer = setTimeout(() => {
            advanceTestimonials();
            scheduleAutoScroll();
        }, delay);
    }

    function pauseAutoScroll() {
        clearTimeout(autoScrollTimer);
        clearTimeout(resumeTimer);
    }

    function resumeAutoScroll() {
        if (isMouseOver || isPointerDown) return;
        clearTimeout(resumeTimer);
        resumeTimer = setTimeout(() => {
            advanceTestimonials();
            scheduleAutoScroll();
        }, resumeDelay);
    }

    testimNext.addEventListener('click', () => {
        pauseAutoScroll();
        testimTrack.scrollBy({ left: cardStep, behavior: 'smooth' });
        resumeAutoScroll();
    });

    testimPrev.addEventListener('click', () => {
        pauseAutoScroll();
        testimTrack.scrollBy({ left: -cardStep, behavior: 'smooth' });
        resumeAutoScroll();
    });

    testimTrack.addEventListener('pointerdown', () => {
        isPointerDown = true;
        pauseAutoScroll();
    });
    const releasePointer = () => {
        isPointerDown = false;
        resumeAutoScroll();
    };
    testimTrack.addEventListener('pointerup', releasePointer);
    testimTrack.addEventListener('pointercancel', releasePointer);
    testimTrack.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'mouse') {
            isMouseOver = true;
            pauseAutoScroll();
        }
    });
    testimTrack.addEventListener('pointerleave', (event) => {
        if (event.pointerType === 'mouse') {
            isMouseOver = false;
            resumeAutoScroll();
        }
    });

    scheduleAutoScroll();
}

// 18. Dynamiczna obsługa przycisku WhatsApp (przenoszenie treści formularza/wyceny)
const whatsappBtn = document.getElementById('whatsapp-contact-btn');
if (whatsappBtn) {
    whatsappBtn.addEventListener('click', (e) => {
        const messageTextarea = document.querySelector('textarea[name="wiadomosc"]');
        const userMessage = messageTextarea ? messageTextarea.value.trim() : '';
        
        const basePhone = '48574322909';
        let defaultText = 'Dzień dobry, proszę o sprawdzenie mojej strony i wycenę potrzebnych poprawek.';
        
        if (userMessage.length > 0) {
            defaultText = userMessage;
        }

        const targetUrl = `https://wa.me/${basePhone}?text=${encodeURIComponent(defaultText)}`;
        whatsappBtn.href = targetUrl;
    });
}
