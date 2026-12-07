// RST welcome popup and site assistant (rule-based, answers from site content).
(function () {
    var WELCOME_KEY = 'rst_welcome_seen';

    var FAQ = [
        {
            keys: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'namaste'],
            answer: 'Hello! Welcome to RST. I can answer questions about our services, academic support, location and how to reach us.',
            quick: ['Services', 'Academic support', 'Contact']
        },
        {
            keys: ['service', 'services', 'what do you do', 'offer', 'what you do'],
            answer: 'We offer EPC project management, manufacturing solutions, civil infrastructure, strategic consulting, training and technical support, and business development. Visit the Services page for details.',
            quick: ['Process', 'Contact']
        },
        {
            keys: ['process', 'phase', 'methodology', 'how do you work', 'steps', 'engagement'],
            answer: 'Every engagement has three phases: Feasibility & Planning, Execution & Supervision, and Commissioning & Handover.',
            quick: ['Services', 'Contact']
        },
        {
            keys: ['academic', 'thesis', 'dissertation', 'research', 'phd', 'diploma', 'degree', 'student', 'laboratory', 'journal', 'publication'],
            answer: 'Our Academic Project Consultation supports Diploma, Degree, PG and PhD students and researchers in management, engineering and science. Support includes laboratory testing support, document readiness, editing, article publication support and pre-submission review. All support is for work that remains your own.',
            quick: ['Academic page', 'Contact']
        },
        {
            keys: ['location', 'where', 'address', 'office', 'pune', 'wagholi', 'city', 'area', 'coverage', 'india', 'pan-india'],
            answer: 'Our office is in Wagholi, Pune, Maharashtra, India. We serve clients across India.',
            quick: ['Contact']
        },
        {
            keys: ['experience', 'years', 'projects', 'track record', 'team', 'pmp', 'expert', 'certified'],
            answer: 'We have 5+ years of experience and have delivered 9 projects. PMP-certified experts are available on call for specialist requirements.',
            quick: ['About', 'Services']
        },
        {
            keys: ['price', 'pricing', 'cost', 'fee', 'fees', 'quote', 'quotation', 'charges', 'rate'],
            answer: 'Fees depend on the scope of your project. Send an enquiry with your requirements and we will get back to you with next steps.',
            quick: ['Contact']
        },
        {
            keys: ['whatsapp', 'phone', 'call', 'mobile', 'number', 'contact', 'email', 'mail', 'reach'],
            answer: 'You can reach us by phone or WhatsApp at +91 9156834002, or by email at info@rst1718.in. We typically respond within 24 business hours.',
            quick: ['Send an enquiry', 'Services']
        },
        {
            keys: ['time', 'respond', 'response', 'reply', 'how long', 'when'],
            answer: 'We typically respond within 24 business hours.',
            quick: ['Contact']
        },
        {
            keys: ['thank', 'thanks', 'thank you', 'great', 'ok', 'okay', 'bye'],
            answer: 'You are welcome! If you need anything else, just ask.',
            quick: []
        }
    ];

    var QUICK_LINKS = {
        'Services': 'services.html',
        'Academic support': 'academic.html',
        'Academic page': 'academic.html',
        'Process': 'services.html',
        'About': 'about.html',
        'Contact': 'contact.html',
        'Send an enquiry': 'contact.html'
    };

    var FALLBACK = 'Sorry, I do not have an answer to that. Please email info@rst1718.in, call +91 9156834002, or use the enquiry form on the Contact page.';

    function getAnswer(text) {
        var q = (text || '').toLowerCase();
        var scored = [];
        FAQ.forEach(function (item) {
            var score = 0;
            item.keys.forEach(function (k) {
                if (q.indexOf(k) !== -1) score += k.length;
            });
            if (score > 0) scored.push({ item: item, score: score });
        });
        if (!scored.length) {
            return { answer: FALLBACK, quick: ['Contact', 'Services'] };
        }
        scored.sort(function (a, b) { return b.score - a.score; });
        var top = scored.slice(0, 2).map(function (s) { return s.item; });
        var answers = [];
        var quick = [];
        top.forEach(function (item) {
            if (answers.indexOf(item.answer) === -1) answers.push(item.answer);
            (item.quick || []).forEach(function (label) {
                if (quick.indexOf(label) === -1) quick.push(label);
            });
        });
        return { answer: answers.join(' '), quick: quick.slice(0, 4) };
    }

    function el(tag, attrs, text) {
        var node = document.createElement(tag);
        if (attrs) {
            Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
        }
        if (text) node.textContent = text;
        return node;
    }

    function seenWelcome() {
        try { return localStorage.getItem(WELCOME_KEY) === '1'; } catch (e) { return false; }
    }

    function markWelcome() {
        try { localStorage.setItem(WELCOME_KEY, '1'); } catch (e) { /* storage unavailable */ }
    }

    function buildWelcome() {
        var overlay = el('div', { class: 'welcome-overlay', id: 'welcome-overlay' });
        var dialog = el('div', { class: 'welcome-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'welcome-title' });
        var close = el('button', { class: 'welcome-close', type: 'button', 'aria-label': 'Close welcome message' }, '×');
        var title = el('h2', { id: 'welcome-title' }, 'Welcome to RST');
        var text = el('p', null, 'EPC project management consultancy in Pune, serving clients across India. How can we help you today?');
        var actions = el('div', { class: 'welcome-actions' });
        actions.appendChild(el('a', { href: 'services.html', class: 'btn btn-primary' }, 'Explore Services'));
        actions.appendChild(el('a', { href: 'contact.html', class: 'btn btn-outline' }, 'Send an Enquiry'));
        var wa = el('a', { href: 'https://wa.me/919156834002', target: '_blank', rel: 'noopener', class: 'welcome-link' });
        wa.appendChild(el('i', { class: 'fab fa-whatsapp' }));
        wa.appendChild(document.createTextNode(' Chat on WhatsApp'));
        dialog.appendChild(close);
        dialog.appendChild(title);
        dialog.appendChild(text);
        dialog.appendChild(actions);
        dialog.appendChild(wa);
        overlay.appendChild(dialog);
        document.body.appendChild(overlay);

        function hide() {
            overlay.classList.remove('open');
            markWelcome();
        }
        close.addEventListener('click', hide);
        overlay.addEventListener('click', function (e) { if (e.target === overlay) hide(); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && overlay.classList.contains('open')) hide();
        });

        setTimeout(function () {
            overlay.classList.add('open');
            close.focus();
        }, 1200);
    }

    function buildChat() {
        var toggle = el('button', { class: 'chat-toggle', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'chat-panel' });
        toggle.appendChild(el('i', { class: 'fas fa-comments' }));
        toggle.appendChild(document.createTextNode(' Chat with us'));

        var panel = el('div', { class: 'chat-panel', id: 'chat-panel', role: 'dialog', 'aria-label': 'RST site assistant' });
        var head = el('div', { class: 'chat-head' });
        head.appendChild(el('span', null, 'RST Assistant'));
        var closeBtn = el('button', { class: 'chat-close', type: 'button', 'aria-label': 'Close chat' }, '×');
        head.appendChild(closeBtn);
        var log = el('div', { class: 'chat-log', 'aria-live': 'polite' });
        var quick = el('div', { class: 'chat-quick' });
        var form = el('form', { class: 'chat-form' });
        var input = el('input', { type: 'text', placeholder: 'Type your question', 'aria-label': 'Your question', maxlength: '300' });
        var send = el('button', { type: 'submit', class: 'btn btn-primary chat-send' }, 'Send');
        form.appendChild(input);
        form.appendChild(send);
        var note = el('p', { class: 'chat-note' }, 'Automated assistant. For detailed help, use the enquiry form.');

        panel.appendChild(head);
        panel.appendChild(log);
        panel.appendChild(quick);
        panel.appendChild(form);
        panel.appendChild(note);
        document.body.appendChild(toggle);
        document.body.appendChild(panel);

        function addMessage(text, who) {
            var msg = el('div', { class: 'chat-msg ' + who });
            msg.textContent = text;
            log.appendChild(msg);
            log.scrollTop = log.scrollHeight;
        }

        function setQuick(items) {
            quick.innerHTML = '';
            (items || []).forEach(function (label) {
                var href = QUICK_LINKS[label];
                if (href) {
                    quick.appendChild(el('a', { href: href, class: 'chat-chip' }, label));
                }
            });
        }

        function reply(text) {
            var r = getAnswer(text);
            addMessage(r.answer, 'bot');
            setQuick(r.quick);
        }

        function open() {
            panel.classList.add('open');
            toggle.setAttribute('aria-expanded', 'true');
            if (!log.hasChildNodes()) {
                addMessage('Hello! Ask me about our services, academic support, location or how to contact us.', 'bot');
                setQuick(['Services', 'Academic support', 'Contact']);
            }
            input.focus();
        }

        function closeChat() {
            panel.classList.remove('open');
            toggle.setAttribute('aria-expanded', 'false');
        }

        toggle.addEventListener('click', function () {
            if (panel.classList.contains('open')) closeChat(); else open();
        });
        closeBtn.addEventListener('click', closeChat);
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && panel.classList.contains('open')) closeChat();
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var text = input.value.trim();
            if (!text) return;
            addMessage(text, 'user');
            input.value = '';
            reply(text);
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        buildChat();
        if (!seenWelcome()) buildWelcome();
    });
})();
