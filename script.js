/* ==========================================================================
   Khanderwal Agro Industries — Animations, Navigation & Floating AI Assistant
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initScrollUI();
    initMobileNav();
    initHeroShowcase();
    initRevealAnimations();
    initCounters();
    initFilters();
    initGalleryLightbox();
    initInquiryForms();
    initFloatingAIAgent();
});

function initScrollUI() {
    const header = document.querySelector('.site-header');
    let progressBar = document.querySelector('.scroll-progress');

    if (!progressBar) {
        progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        progressBar.setAttribute('aria-hidden', 'true');
        document.body.prepend(progressBar);
    }

    const update = () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
        progressBar.style.width = `${pct}%`;

        if (header) {
            header.classList.toggle('scrolled', scrollTop > 24);
        }
    };

    window.addEventListener('scroll', update, { passive: true });
    update();
}

function initMobileNav() {
    const toggle = document.querySelector('[data-menu-toggle]');
    const navLinks = document.querySelector('[data-nav-links]');
    if (!toggle || !navLinks) return;

    toggle.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(isOpen));
        const icon = toggle.querySelector('i');
        if (icon) {
            icon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
        }
    });

    navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            toggle.setAttribute('aria-expanded', 'false');
            const icon = toggle.querySelector('i');
            if (icon) icon.className = 'fa-solid fa-bars';
        });
    });
}

function initHeroShowcase() {
    const slides = document.querySelectorAll('[data-hero-slide]');
    const dots = document.querySelectorAll('[data-hero-dot]');
    const titleEl = document.querySelector('[data-hero-caption-title]');
    const subEl = document.querySelector('[data-hero-caption-sub]');
    if (!slides.length) return;

    let current = 0;
    let timer = null;

    const showSlide = (idx) => {
        current = (idx + slides.length) % slides.length;
        slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
        dots.forEach((dot, i) => dot.classList.toggle('active', i === current));

        const activeSlide = slides[current];
        if (titleEl && activeSlide.dataset.title) titleEl.textContent = activeSlide.dataset.title;
        if (subEl && activeSlide.dataset.sub) subEl.textContent = activeSlide.dataset.sub;
    };

    const startAuto = () => {
        stopAuto();
        timer = setInterval(() => showSlide(current + 1), 4200);
    };

    const stopAuto = () => {
        if (timer) clearInterval(timer);
    };

    dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
            showSlide(idx);
            startAuto();
        });
    });

    startAuto();
}

function initRevealAnimations() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    if (!('IntersectionObserver' in window)) {
        elements.forEach((el) => el.classList.add('visible'));
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12 }
    );

    elements.forEach((el) => observer.observe(el));
}

function initCounters() {
    const counters = document.querySelectorAll('[data-counter-target]');
    if (!counters.length) return;

    const animateCounter = (el) => {
        const target = Number(el.dataset.counterTarget || 0);
        const suffix = el.dataset.counterSuffix || '';
        const duration = 1250;
        const start = performance.now();

        const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(target * eased);
            el.textContent = `${current}${suffix}`;
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = `${target}${suffix}`;
            }
        };

        requestAnimationFrame(step);
    };

    if (!('IntersectionObserver' in window)) {
        counters.forEach(animateCounter);
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.35 }
    );

    counters.forEach((counter) => observer.observe(counter));
}

function initFilters() {
    const buttons = document.querySelectorAll('[data-filter-btn]');
    const items = document.querySelectorAll('[data-filter-item]');
    if (!buttons.length || !items.length) return;

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const category = btn.dataset.filterBtn;

            buttons.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            items.forEach((item) => {
                const itemCat = item.dataset.filterItem;
                const match = category === 'all' || itemCat === category;
                item.style.display = match ? '' : 'none';
            });
        });
    });
}

function initGalleryLightbox() {
    const cards = document.querySelectorAll('.gallery-card');
    if (!cards.length) return;

    const modal = document.createElement('div');
    modal.className = 'gallery-lightbox';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Image Preview');
    modal.innerHTML = `
        <div class="lightbox-frame">
            <img src="" alt="" data-lightbox-img>
            <div class="lightbox-bar">
                <strong data-lightbox-caption></strong>
                <button type="button" class="lightbox-close" data-lightbox-close aria-label="Close preview">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    const modalImg = modal.querySelector('[data-lightbox-img]');
    const modalCaption = modal.querySelector('[data-lightbox-caption]');
    const closeBtn = modal.querySelector('[data-lightbox-close]');

    const closeModal = () => modal.classList.remove('open');

    cards.forEach((card) => {
        card.addEventListener('click', () => {
            const img = card.querySelector('img');
            const title = card.querySelector('.gallery-caption h4')?.textContent || img?.alt || '';
            if (!img) return;
            modalImg.src = img.getAttribute('src');
            modalImg.alt = img.alt || title;
            modalCaption.textContent = title;
            modal.classList.add('open');
        });
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });
}

function initInquiryForms() {
    const forms = document.querySelectorAll('[data-inquiry-form]');
    if (!forms.length) return;

    const targetEmail = 'khanderwaluchana@gmail.com';
    const isHttp = window.location.protocol !== 'file:';

    if (isHttp && !document.querySelector('link[href="https://formsubmit.co"]')) {
        const preconnect = document.createElement('link');
        preconnect.rel = 'preconnect';
        preconnect.href = 'https://formsubmit.co';
        document.head.appendChild(preconnect);
    }

    forms.forEach((form) => {
        const statusEl = form.querySelector('[data-form-status]');

        form.addEventListener('submit', (event) => {
            event.preventDefault();

            const name = (form.querySelector('[name="name"]')?.value || '').trim();
            const phone = (form.querySelector('[name="phone"]')?.value || '').trim();
            const product = (form.querySelector('[name="product"]')?.value || '').trim();
            const message = (form.querySelector('[name="message"]')?.value || '').trim();

            if (!name || !phone) {
                if (statusEl) {
                    statusEl.className = 'form-status error';
                    statusEl.textContent = 'Please enter both your name and phone number so our team can reach you.';
                }
                return;
            }

            const subjectText = `Website Inquiry from ${name}${product ? ` — ${product}` : ''}`;
            const subject = encodeURIComponent(subjectText);
            const body = encodeURIComponent(
                `Name: ${name}\nPhone: ${phone}\nProduct / Topic: ${product || 'General Inquiry'}\n\nMessage:\n${message || 'Please share details and pricing.'}`
            );
            const mailtoUrl = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
            const callLinks = `<a href="tel:+919416664850" style="font-weight:700;text-decoration:underline;">+91 94166-64850</a> / <a href="tel:+919466252005" style="font-weight:700;text-decoration:underline;">+91 94662-52005</a>`;
            const safeName = escapeHtml(name);

            form.reset();

            if (!isHttp) {
                if (statusEl) {
                    statusEl.className = 'form-status success';
                    statusEl.innerHTML = `Thank you, <strong>${safeName}</strong>! Click <a href="${mailtoUrl}" style="font-weight:700;text-decoration:underline;">Send Query to ${targetEmail}</a> or call ${callLinks}.`;
                }
                return;
            }

            // Instant optimistic UI response while sending in the background
            if (statusEl) {
                statusEl.className = 'form-status success';
                statusEl.innerHTML = `Thank you, <strong>${safeName}</strong>! Your inquiry has been submitted to <strong>${targetEmail}</strong>. For urgent help, call ${callLinks}.`;
            }

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 4000);

            fetch(`https://formsubmit.co/ajax/${targetEmail}`, {
                method: 'POST',
                keepalive: true,
                signal: controller.signal,
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    _subject: subjectText,
                    _template: 'table',
                    _captcha: 'false',
                    name,
                    phone,
                    product: product || 'General Inquiry',
                    message: message || 'Please share details and pricing.'
                })
            })
                .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Request failed'))))
                .then((data) => {
                    if (!(data.success === 'true' || data.success === true)) {
                        throw new Error('Submission not confirmed');
                    }
                })
                .catch(() => {
                    if (statusEl) {
                        statusEl.innerHTML = `Thank you, <strong>${safeName}</strong>! Quick backup: <a href="${mailtoUrl}" style="font-weight:700;text-decoration:underline;">Send via Email App to ${targetEmail}</a> or call ${callLinks}.`;
                    }
                })
                .finally(() => {
                    clearTimeout(timeoutId);
                });
        });
    });
}

/* ==========================================================================
   Floating AI Farmer & Machinery Assistant ("Kisan Mitra AI")
   ========================================================================== */
function initFloatingAIAgent() {
    if (document.querySelector('.ai-widget-root')) return;

    const root = document.createElement('div');
    root.className = 'ai-widget-root';
    root.innerHTML = `
        <div class="ai-chat-panel" id="aiChatPanel" role="dialog" aria-label="Khanderwal Agro AI Assistant" aria-hidden="true">
            <div class="ai-chat-header">
                <div class="ai-header-id">
                    <div class="ai-header-badge"><i class="fa-solid fa-robot"></i></div>
                    <div>
                        <h4>Kisan Mitra AI</h4>
                        <p><span class="pulse-dot"></span> Khanderwal Agro Assistant</p>
                    </div>
                </div>
                <div class="ai-header-actions">
                    <button type="button" class="ai-icon-btn" data-ai-clear title="Reset Chat" aria-label="Reset Chat">
                        <i class="fa-solid fa-rotate-right"></i>
                    </button>
                    <button type="button" class="ai-icon-btn" data-ai-close title="Close Assistant" aria-label="Close Assistant">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            </div>

            <div class="ai-messages" data-ai-messages></div>

            <div class="ai-quick-chips" data-ai-chips>
                <button type="button" class="ai-chip" data-ai-prompt="Which thresher is best for my farm?">Best Thresher?</button>
                <button type="button" class="ai-chip" data-ai-prompt="Tell me about Straw Reaper">Straw Reaper</button>
                <button type="button" class="ai-chip" data-ai-prompt="Tell me about Spray Pump">Spray Pump</button>
                <button type="button" class="ai-chip" data-ai-prompt="Tell me about Cultivator">Cultivator</button>
                <button type="button" class="ai-chip" data-ai-prompt="Tell me about Disc Harrow soil prep">Disc Harrow</button>
                <button type="button" class="ai-chip" data-ai-prompt="Tips before threshing wheat or mustard">Farming Tips</button>
                <button type="button" class="ai-chip" data-ai-prompt="Price, dealer and contact details">Price & Contact</button>
                <button type="button" class="ai-chip" data-ai-prompt="Hinglish / Hindi me madad chahiye">हिंदी / Hinglish</button>
            </div>

            <form class="ai-input-bar" data-ai-form>
                <input type="text" data-ai-input placeholder="Ask about threshers, crops, soil or pricing..." autocomplete="off" aria-label="Ask Kisan Mitra AI">
                <button type="submit" class="ai-send-btn" aria-label="Send question">
                    <i class="fa-solid fa-paper-plane"></i>
                </button>
            </form>
        </div>

        <button type="button" class="ai-fab" data-ai-toggle aria-expanded="false" aria-controls="aiChatPanel">
            <span class="ai-fab-avatar"><i class="fa-solid fa-wheat-awn"></i></span>
            <span class="ai-fab-text">
                <strong>Ask Agro AI</strong>
                <span>Farmer &amp; Machine Help</span>
            </span>
        </button>
    `;

    document.body.appendChild(root);

    const panel = root.querySelector('#aiChatPanel');
    const toggleBtn = root.querySelector('[data-ai-toggle]');
    const closeBtn = root.querySelector('[data-ai-close]');
    const clearBtn = root.querySelector('[data-ai-clear]');
    const messagesEl = root.querySelector('[data-ai-messages]');
    const form = root.querySelector('[data-ai-form]');
    const input = root.querySelector('[data-ai-input]');
    const chips = root.querySelectorAll('[data-ai-prompt]');

    const renderWelcome = () => {
        messagesEl.innerHTML = '';
        appendBotMessage(
            `Namaste! Welcome to <strong>Khanderwal Agro Industries</strong> (Uchana Mandi, Haryana).<br><br>I can help you with:
            <ul>
                <li>Our 6 machines: <strong>Thresher B2B</strong>, <strong>Multicrop Thresher</strong>, <strong>Disc Harrow</strong>, <strong>Cultivator</strong>, <strong>Straw Reaper</strong> &amp; <strong>Spray Pump</strong></li>
                <li>Crop harvesting, straw management, spraying &amp; soil preparation tips</li>
                <li>Pricing inquiries, dealership &amp; direct factory contact</li>
            </ul>`,
            [
                { label: 'View Products', href: 'products.html', icon: 'fa-tractor' },
                { label: 'Call +91 94166-64850', href: 'tel:+919416664850', icon: 'fa-phone' }
            ]
        );
    };

    const setOpen = (open) => {
        panel.classList.toggle('open', open);
        panel.setAttribute('aria-hidden', String(!open));
        toggleBtn.setAttribute('aria-expanded', String(open));
        if (open) {
            setTimeout(() => input.focus(), 160);
        }
    };

    toggleBtn.addEventListener('click', () => {
        setOpen(!panel.classList.contains('open'));
    });

    closeBtn.addEventListener('click', () => setOpen(false));

    clearBtn.addEventListener('click', renderWelcome);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && panel.classList.contains('open')) {
            setOpen(false);
        }
    });

    chips.forEach((chip) => {
        chip.addEventListener('click', () => {
            const prompt = chip.dataset.aiPrompt;
            if (!prompt) return;
            handleUserQuestion(prompt);
        });
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const question = input.value.trim();
        if (!question) return;
        input.value = '';
        handleUserQuestion(question);
    });

    function appendUserMessage(text) {
        const msg = document.createElement('div');
        msg.className = 'ai-msg user';
        msg.innerHTML = `<div class="ai-bubble">${escapeHtml(text)}</div>`;
        messagesEl.appendChild(msg);
        messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function appendBotMessage(html, actions = []) {
        const msg = document.createElement('div');
        msg.className = 'ai-msg bot';

        let actionsHtml = '';
        if (actions.length) {
            actionsHtml = `<div class="ai-inline-actions">${actions
                .map(
                    (a) =>
                        `<a class="ai-action-pill" href="${a.href}"><i class="fa-solid ${a.icon}"></i> ${escapeHtml(a.label)}</a>`
                )
                .join('')}</div>`;
        }

        msg.innerHTML = `<div class="ai-bubble">${html}${actionsHtml}</div>`;
        messagesEl.appendChild(msg);
        messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function handleUserQuestion(question) {
        appendUserMessage(question);

        const typing = document.createElement('div');
        typing.className = 'ai-typing';
        typing.innerHTML = '<span></span><span></span><span></span>';
        messagesEl.appendChild(typing);
        messagesEl.scrollTop = messagesEl.scrollHeight;

        setTimeout(() => {
            typing.remove();
            const reply = generateAgroAIResponse(question);
            appendBotMessage(reply.html, reply.actions);
        }, 420);
    }

    renderWelcome();
}

function generateAgroAIResponse(rawQuery) {
    const q = rawQuery.toLowerCase();

    // Hindi / Hinglish detection
    if (/(hindi|hinglish|madad|namaste|kisan|gehu|sarson|daam|kimat|kahan|kaise)/.test(q)) {
        if (/(daam|price|kimat|rate|cost|quote)/.test(q)) {
            return {
                html: `Kisi bhi machine (<strong>Thresher B2B</strong>, <strong>Multicrop Thresher</strong>, ya <strong>Disc Harrow</strong>) ke latest price aur delivery ki jankari ke liye aap seedha hamari Uchana Mandi team se baat kar sakte hain:`,
                actions: [
                    { label: 'Call +91 94166-64850', href: 'tel:+919416664850', icon: 'fa-phone' },
                    { label: 'Send Inquiry', href: 'contact.html', icon: 'fa-envelope' }
                ]
            };
        }
        return {
            html: `Namaste Kisan Bhai! <strong>Khanderwal Agro Industries</strong> (Uchana Mandi, Haryana) me aapka swagat hai. Aap kya jaanna chahte hain?
            <ul>
                <li><strong>Thresher B2B &amp; Multicrop Thresher:</strong> Gehu, sarson, chana aur commercial grain harvesting ke liye.</li>
                <li><strong>Cultivator &amp; Disc Harrow:</strong> Khet ki jutai, kharpatwar hatane aur seedbed taiyar karne ke liye.</li>
                <li><strong>Straw Reaper:</strong> Katai ke baad bachi hui fasal/parali (bhusa) kaatne aur manage karne ke liye (56" &amp; 60" inch).</li>
                <li><strong>Spray Pump:</strong> Keetnashak aur liquid khad chhidkav ke liye (400–1000L tank).</li>
            </ul>`,
            actions: [
                { label: 'Explore Products', href: 'products.html', icon: 'fa-tractor' },
                { label: 'Call +91 94166-64850', href: 'tel:+919416664850', icon: 'fa-phone' },
                { label: 'Call +91 94662-52005', href: 'tel:+919466252005', icon: 'fa-phone' }
            ]
        };
    }

    // Choosing between threshers / best thresher
    if (/(which thresher|best thresher|compare|difference|b2b|multicrop|thresher)/.test(q) && !/(tips|moisture|maintain|maintenance|care|before)/.test(q)) {
        if (q.includes('b2b') && !q.includes('multicrop')) {
            return {
                html: `Our <strong>Thresher B2B</strong> is designed for high yield and commercial productivity—ideal if you handle high-volume harvesting or B2B contracting work.`,
                actions: [
                    { label: 'View Thresher B2B', href: 'b2b.html', icon: 'fa-arrow-right' },
                    { label: 'Request Quote', href: 'contact.html', icon: 'fa-file-invoice' }
                ]
            };
        }
        if (q.includes('multicrop') && !q.includes('b2b')) {
            return {
                html: `Our <strong>Multicrop Thresher</strong> is a powerful thresher built for efficient grain processing across multiple seasonal crops—great for farmers growing varied crops across Rabi &amp; Kharif seasons.`,
                actions: [
                    { label: 'View Multicrop Thresher', href: 'multicrop.html', icon: 'fa-arrow-right' },
                    { label: 'Request Quote', href: 'contact.html', icon: 'fa-file-invoice' }
                ]
            };
        }
        return {
            html: `Here is a quick guide to picking the right thresher:
            <ul>
                <li><strong>Thresher B2B:</strong> Best when you need high yield and commercial-scale productivity.</li>
                <li><strong>Multicrop Thresher:</strong> Best when you process multiple grain varieties across seasons with one powerful machine.</li>
            </ul>
            Tell us your tractor HP and primary crop, or call our team for exact model matching.`,
            actions: [
                { label: 'Thresher B2B', href: 'b2b.html', icon: 'fa-wheat-awn' },
                { label: 'Multicrop Thresher', href: 'multicrop.html', icon: 'fa-seedling' },
                { label: 'Call Experts', href: 'tel:+919416664850', icon: 'fa-phone' }
            ]
        };
    }

    // Straw Reaper specifications & guide
    if (/(straw|reaper|bhusa|residue|stubble|parali)/.test(q)) {
        return {
            html: `Our <strong>Straw Reaper</strong> collects, cuts, and crushes leftover crop residue after harvesting—saving time and labour while preparing your field for the next crop.
            <ul>
                <li><strong>Thresher Size:</strong> 56" &amp; 60" inch</li>
                <li><strong>Gear Box &amp; Shaft:</strong> Heavy Duty Gear &amp; 63mm Bright Bar Shaft</li>
                <li><strong>Pulley &amp; Bearings:</strong> Top Brand Taper Lock Bush &amp; Triple Seal Dust Proof Bearings</li>
            </ul>`,
            actions: [
                { label: 'View Straw Reaper', href: 'reaper.html', icon: 'fa-arrow-right' },
                { label: 'WhatsApp Us', href: 'https://wa.me/919416664850?text=Hello%20I%20want%20information%20about%20Straw%20Reaper.', icon: 'fa-comment' }
            ]
        };
    }

    // Spray Pump specifications & guide
    if (/(spray|pump|pesticide|insecticide|fungicide|fertilizer|tank|gun|yasung)/.test(q)) {
        return {
            html: `Our <strong>Spray Pump</strong> is built for uniform spraying of pesticides, insecticides, fungicides, and liquid fertilizers.
            <ul>
                <li><strong>Spray Tank:</strong> Highly Durable — 400, 500, 600 &amp; 1000 Liter options</li>
                <li><strong>Spray Pipe &amp; Gun:</strong> Yasung Korea High Quality 10mm Pipe &amp; Metal Body Gun (pressure up to 25 ft)</li>
                <li><strong>Frame &amp; Drive:</strong> Heavy &amp; Rigid Structure with Heavy Duty Export Quality Pulley &amp; Belt</li>
            </ul>`,
            actions: [
                { label: 'View Spray Pump', href: 'spray.html', icon: 'fa-arrow-right' },
                { label: 'WhatsApp Us', href: 'https://wa.me/919416664850?text=Hello%20I%20want%20information%20about%20Spray%20Pump.', icon: 'fa-comment' }
            ]
        };
    }

    // Cultivator specifications & guide
    if (/(cultivator|tyne|tine|shovel|pipe|fold|hitch|till|weed)/.test(q)) {
        return {
            html: `Our heavy-duty steel <strong>Cultivator</strong> loosens hard soil, removes weeds, and creates the ideal seedbed for better crop growth.
            <ul>
                <li><strong>Frame:</strong> 3 Pipe Rigid Structure</li>
                <li><strong>Tyne Options:</strong> 11, 13, 15, &amp; 17 Tynes</li>
                <li><strong>Hitch &amp; Folding:</strong> Heavy Duty Plate Hitch &amp; Easy Foldable Pin System</li>
                <li><strong>Shovel:</strong> Heat Treated Shovel for long service life &amp; fuel efficiency</li>
            </ul>`,
            actions: [
                { label: 'View Cultivator', href: 'cultivator.html', icon: 'fa-arrow-right' },
                { label: 'WhatsApp Us', href: 'https://wa.me/919416664850?text=Hello%20I%20want%20information%20about%20Cultivator.', icon: 'fa-comment' }
            ]
        };
    }

    // Disc Harrow & Soil Preparation
    if (/(harrow|disc|soil|tillage|seedbed|plough|mitti|land|field prep)/.test(q)) {
        return {
            html: `Our <strong>Disc Harrow</strong> is engineered for optimal soil preparation.
            <ul>
                <li><strong>Key Farmer Benefits:</strong> Breaks hard clods, mixes leftover crop stubble/residue into topsoil, controls early weeds, and levels the seedbed for uniform germination.</li>
                <li><strong>Field Tip:</strong> Harrow when topsoil has light moisture (neither waterlogged nor rock-hard) for lower tractor fuel consumption and finer tilth.</li>
            </ul>`,
            actions: [
                { label: 'View Disc Harrow', href: 'harrow.html', icon: 'fa-arrow-right' },
                { label: 'Get Pricing', href: 'contact.html', icon: 'fa-phone' }
            ]
        };
    }

    // Farmer crop, threshing, maintenance & seasonal tips
    if (/(tip|wheat|mustard|paddy|rice|soybean|gram|chana|crop|harvest|moisture|maintain|maintenance|safety|service|belt|bearing|tractor)/.test(q)) {
        return {
            html: `Practical farmer checklist for smooth threshing &amp; higher grain quality:
            <ul>
                <li><strong>Check Crop Moisture:</strong> Harvested crop should be properly sun-dried so grain separates cleanly without crushing or choking the drum.</li>
                <li><strong>Pre-Season Check:</strong> Inspect belts, pulleys, bearings, and sieves, and keep safety shields firmly in place before PTO engagement.</li>
                <li><strong>Steady Feeding:</strong> Feed stalks evenly into the hopper to keep fuel usage low and grain output clean.</li>
            </ul>
            Need crop-specific advice for our machines? Our team in Uchana Mandi can guide you.`,
            actions: [
                { label: 'Call +91 94166-64850', href: 'tel:+919416664850', icon: 'fa-phone' },
                { label: 'View All Machines', href: 'products.html', icon: 'fa-tractor' }
            ]
        };
    }

    // Pricing, Dealership, Contact, Location
    if (/(price|cost|quote|rate|dealer|dealership|contact|phone|call|email|address|location|uchana|haryana|visit|buy)/.test(q)) {
        return {
            html: `You can connect directly with <strong>Khanderwal Agro Industries</strong> (25+ years experience, 50+ dealers, 1500+ happy farmers):
            <ul>
                <li><strong>Phone:</strong> +91 94166-64850 / +91 94662-52005</li>
                <li><strong>Official Email:</strong> khanderwaluchana@gmail.com</li>
                <li><strong>Location:</strong> Uchana Mandi, Haryana (126115), India</li>
            </ul>`,
            actions: [
                { label: 'Call +91 94166-64850', href: 'tel:+919416664850', icon: 'fa-phone' },
                { label: 'Call +91 94662-52005', href: 'tel:+919466252005', icon: 'fa-phone' },
                { label: 'Open Inquiry Form', href: 'contact.html', icon: 'fa-paper-plane' }
            ]
        };
    }

    // About / Company trust
    if (/(about|company|experience|trust|quality|who are you|khanderwal)/.test(q)) {
        return {
            html: `<strong>Khanderwal Agro Industries</strong> manufactures high-quality agricultural machinery in Uchana Mandi, Haryana (126115), India.
            <ul>
                <li><strong>1500+</strong> Happy Farmers</li>
                <li><strong>25+</strong> Years Experience</li>
                <li><strong>50+</strong> Dealers Network</li>
                <li><strong>100%</strong> Customer Satisfaction Focus</li>
            </ul>`,
            actions: [
                { label: 'About Us', href: 'aboutus.html', icon: 'fa-building' },
                { label: 'Explore Products', href: 'products.html', icon: 'fa-tractor' }
            ]
        };
    }

    // Fallback helpful response
    return {
        html: `I can help with agricultural machinery &amp; farmer questions! Try asking about:
        <ul>
            <li><strong>Thresher B2B</strong> &amp; <strong>Multicrop Thresher</strong></li>
            <li><strong>Straw Reaper</strong> (56" &amp; 60") &amp; <strong>Spray Pump</strong> (400–1000L)</li>
            <li><strong>Cultivator</strong> (11–17 Tynes) &amp; <strong>Disc Harrow</strong></li>
            <li><strong>Crop care, threshing &amp; pre-season maintenance</strong></li>
            <li><strong>Pricing, dealership, or Uchana Mandi contact details</strong></li>
        </ul>`,
        actions: [
            { label: 'Explore Products', href: 'products.html', icon: 'fa-tractor' },
            { label: 'Call +91 94166-64850', href: 'tel:+919416664850', icon: 'fa-phone' }
        ]
    };
}

function escapeHtml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
