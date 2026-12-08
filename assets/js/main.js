/* Полискан — общ скрипт */
(function () {
    'use strict';

    var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* header on scroll */
    var header = document.querySelector('.site-header');
    function onScroll() {
        if (!header) return;
        if (window.scrollY > 40) header.classList.add('scrolled');
        else header.classList.remove('scrolled');
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* mobile menu */
    var burger = document.querySelector('.burger');
    var mnav = document.querySelector('.mnav');
    if (burger && mnav) {
        function closeMnav() {
            mnav.classList.remove('open');
            burger.classList.remove('open');
            document.body.style.overflow = '';
            onScroll(); /* restore header state */
        }
        burger.addEventListener('click', function () {
            var open = mnav.classList.toggle('open');
            burger.classList.toggle('open', open);
            document.body.style.overflow = open ? 'hidden' : '';
            if (open) header.classList.remove('scrolled'); /* keep header dark-on-dark over the overlay */
            else onScroll();
        });
        mnav.querySelectorAll('a').forEach(function (a) {
            a.addEventListener('click', closeMnav);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && mnav.classList.contains('open')) closeMnav();
        });
    }

    /* staggered reveal: siblings without a manual delay class get an automatic cascade */
    if (!RM) {
        var groups = new Map();
        document.querySelectorAll('.reveal:not(.d1):not(.d2):not(.d3)').forEach(function (el) {
            var p = el.parentNode;
            if (!groups.has(p)) groups.set(p, []);
            groups.get(p).push(el);
        });
        groups.forEach(function (els) {
            if (els.length < 2) return;
            els.forEach(function (el, i) {
                el.style.transitionDelay = Math.min(i * 90, 450) + 'ms';
            });
        });
    }

    /* reveal on scroll */
    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            if (e.isIntersecting) {
                e.target.classList.add('in');
                io.unobserve(e.target);
                /* clear the stagger delay once revealed so hover effects stay snappy */
                var el = e.target;
                if (el.style.transitionDelay) {
                    var wait = (parseFloat(el.style.transitionDelay) || 0) + 800;
                    setTimeout(function () { el.style.transitionDelay = ''; }, wait);
                }
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

    /* animated stat counters */
    function animateNum(el) {
        var textNode = el.childNodes[0];
        if (!textNode || textNode.nodeType !== 3) return;
        var raw = textNode.textContent.trim();
        var digits = raw.replace(/[\s ]/g, '');
        if (!/^\d+$/.test(digits)) return; /* ranges like 24–48 stay static */
        var target = parseInt(digits, 10);
        var spaced = /[\s ]/.test(raw);
        var t0 = null, dur = 1600;
        function fmt(v) {
            var s = String(v);
            if (spaced && s.length > 3) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
            return s;
        }
        function step(ts) {
            if (!t0) t0 = ts;
            var p = Math.min((ts - t0) / dur, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            textNode.textContent = fmt(Math.round(target * eased));
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }
    var statNums = document.querySelectorAll('.stat .num');
    if (statNums.length && !RM) {
        var cio = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) {
                    cio.unobserve(e.target);
                    animateNum(e.target);
                }
            });
        }, { threshold: 0.4 });
        statNums.forEach(function (n) { cio.observe(n); });
    }

    /* subtle parallax on inner page heroes */
    var phBg = document.querySelector('.page-hero .hero-bg');
    if (phBg && !RM) {
        var plxTicking = false;
        function plx() {
            var y = Math.min(window.scrollY, window.innerHeight);
            phBg.style.transform = 'translate3d(0,' + (y * 0.22).toFixed(1) + 'px,0) scale(1.14)';
            plxTicking = false;
        }
        window.addEventListener('scroll', function () {
            if (!plxTicking) { requestAnimationFrame(plx); plxTicking = true; }
        }, { passive: true });
    }

    /* back to top */
    var toTop = document.createElement('button');
    toTop.className = 'to-top';
    toTop.setAttribute('aria-label', 'Обратно към началото');
    toTop.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>';
    document.body.appendChild(toTop);
    toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
    });
    window.addEventListener('scroll', function () {
        toTop.classList.toggle('show', window.scrollY > 650);
    }, { passive: true });

    /* faq accordion */
    document.querySelectorAll('.faq-q').forEach(function (q) {
        q.addEventListener('click', function () {
            var item = q.parentElement;
            var answer = item.querySelector('.faq-a');
            var isOpen = item.classList.contains('open');
            document.querySelectorAll('.faq-item.open').forEach(function (other) {
                other.classList.remove('open');
                other.querySelector('.faq-a').style.maxHeight = null;
            });
            if (!isOpen) {
                item.classList.add('open');
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });

    /* ---------- localized minimal contact form via Web3Forms ----------
       Only name, contact method, country, and preferred language are sent.
       The page never puts submitted values in a URL or analytics event. */
    var WEB3FORMS_KEY = '9930175e-03d7-4f5e-a870-5ff87d0f319f'; /* <-- paste the access key here */
    var FORM_INBOX = 'info@polyscan.bg';

    var FORM_COPY = {
        bg: {
            code: 'bg', title: 'Изпратете запитване', intro: 'Оставете име и начин за връзка. Не изпращайте медицински документи или данни за диагноза.',
            labels: { name: 'Име и фамилия *', contact: 'Телефон с международен код или имейл *', country: 'Държава *', language: 'Предпочитан език *' },
            placeholders: { name: 'Вашето име', contact: '+359… или name@example.com' },
            countries: { placeholder: 'Изберете държава', BG: 'България', MK: 'Северна Македония', RS: 'Сърбия', RO: 'Румъния', GB: 'Обединеното кралство', DE: 'Германия', OTHER: 'Друга държава' },
            languages: { placeholder: 'Изберете език', bg: 'Български', 'mk-MK': 'Македонски', 'sr-Latn': 'Сръбски (латиница)', 'sr-Cyrl': 'Сръбски (кирилица)', 'ro-RO': 'Румънски', 'en-GB': 'Английски', 'de-DE': 'Немски' },
            consent: 'Прочетох и приемам', privacy: 'Политиката за поверителност', submit: 'Изпратете запитване', sending: 'Изпращане…', sent: 'Изпратено ✓',
            note: 'Не изпращайте медицински документи или данни за диагноза през тази форма. Регистратурата ще предложи отделен защитен канал след първия контакт.',
            subject: 'Запитване през сайта — български', fromName: 'Уебсайтът на Полискан — форма',
            requiredName: 'Въведете име и фамилия.', invalidContact: 'Въведете телефон с международен код или валиден имейл адрес.', requiredCountry: 'Изберете държава.', requiredLanguage: 'Изберете предпочитан език.', requiredConsent: 'Приемете политиката за поверителност, за да изпратите запитването.',
            success: 'Благодарим! Запитването е получено. Регистратурата ще потвърди удобен час и крайната цена преди пътуването.',
            unavailable: 'Формата временно не е достъпна. Обадете ни се на +359 2 4517 680 или пишете на info@polyscan.bg.',
            failure: 'Заявката не можа да бъде изпратена. Обадете ни се на +359 2 4517 680 или пишете на info@polyscan.bg.',
            emailLabels: { name: 'Име', contact: 'Телефон или имейл', country: 'Държава', language: 'Предпочитан език' }
        },
        'mk-MK': {
            code: 'mk-MK', title: 'Испратете барање', intro: 'Оставете име и начин за контакт. Не испраќајте медицински документи или информации за дијагноза.',
            labels: { name: 'Име и презиме *', contact: 'Телефон со меѓународен код или е-пошта *', country: 'Држава *', language: 'Посакуван јазик *' },
            placeholders: { name: 'Вашето име и презиме', contact: '+389… или ime@example.com' },
            countries: { placeholder: 'Изберете држава', BG: 'Бугарија', MK: 'Северна Македонија', RS: 'Србија', RO: 'Романија', GB: 'Обединетото Кралство', DE: 'Германија', OTHER: 'Друга држава' },
            languages: { placeholder: 'Изберете јазик', bg: 'Бугарски', 'mk-MK': 'Македонски', 'sr-Latn': 'Српски (латиница)', 'sr-Cyrl': 'Српски (кирилица)', 'ro-RO': 'Романски', 'en-GB': 'Англиски', 'de-DE': 'Германски' },
            consent: 'Ја прочитав и ја прифаќам', privacy: 'Политиката за приватност', submit: 'Испратете барање', sending: 'Се испраќа…', sent: 'Испратено ✓',
            note: 'Не испраќајте медицински документи или информации за дијагноза преку оваа форма. По првиот контакт, регистратурата ќе предложи посебен безбеден канал.',
            subject: 'Барање преку веб-страницата — македонски', fromName: 'Веб-страницата на Полискан — форма',
            requiredName: 'Внесете име и презиме.', invalidContact: 'Внесете телефон со меѓународен код или валидна е-пошта.', requiredCountry: 'Изберете држава.', requiredLanguage: 'Изберете посакуван јазик.', requiredConsent: 'Прифатете ја политиката за приватност за да го испратите барањето.',
            success: 'Ви благодариме! Барањето е примено. Регистратурата ќе потврди соодветен термин и конечна цена пред патувањето.',
            unavailable: 'Формата привремено не е достапна. Јавете се на +359 2 4517 680 или пишете на info@polyscan.bg.',
            failure: 'Барањето не можеше да се испрати. Јавете се на +359 2 4517 680 или пишете на info@polyscan.bg.',
            emailLabels: { name: 'Име', contact: 'Телефон или е-пошта', country: 'Држава', language: 'Посакуван јазик' }
        },
        'sr-Latn': {
            code: 'sr-Latn', title: 'Pošaljite upit', intro: 'Ostavite ime i način za kontakt. Nemojte slati medicinsku dokumentaciju ili podatke o dijagnozi.',
            labels: { name: 'Ime i prezime *', contact: 'Telefon sa međunarodnim pozivnim brojem ili imejl *', country: 'Država *', language: 'Željeni jezik *' },
            placeholders: { name: 'Vaše ime i prezime', contact: '+381… ili ime@example.com' },
            countries: { placeholder: 'Izaberite državu', BG: 'Bugarska', MK: 'Severna Makedonija', RS: 'Srbija', RO: 'Rumunija', GB: 'Ujedinjeno Kraljevstvo', DE: 'Nemačka', OTHER: 'Druga država' },
            languages: { placeholder: 'Izaberite jezik', bg: 'Bugarski', 'mk-MK': 'Makedonski', 'sr-Latn': 'Srpski (latinica)', 'sr-Cyrl': 'Srpski (ćirilica)', 'ro-RO': 'Rumunski', 'en-GB': 'Engleski', 'de-DE': 'Nemački' },
            consent: 'Pročitao/la sam i prihvatam', privacy: 'Politiku privatnosti', submit: 'Pošaljite upit', sending: 'Slanje…', sent: 'Poslato ✓',
            note: 'Nemojte slati medicinsku dokumentaciju ili podatke o dijagnozi putem ovog obrasca. Nakon prvog kontakta, recepcija će predložiti poseban bezbedan kanal.',
            subject: 'Upit preko sajta — srpski (latinica)', fromName: 'Poliscan sajt — obrazac',
            requiredName: 'Unesite ime i prezime.', invalidContact: 'Unesite telefon sa međunarodnim pozivnim brojem ili važeću imejl adresu.', requiredCountry: 'Izaberite državu.', requiredLanguage: 'Izaberite željeni jezik.', requiredConsent: 'Prihvatite politiku privatnosti da biste poslali upit.',
            success: 'Hvala! Upit je primljen. Recepcija će potvrditi odgovarajući termin i konačnu cenu pre putovanja.',
            unavailable: 'Obrazac trenutno nije dostupan. Pozovite +359 2 4517 680 ili pišite na info@polyscan.bg.',
            failure: 'Upit nije mogao da bude poslat. Pozovite +359 2 4517 680 ili pišite na info@polyscan.bg.',
            emailLabels: { name: 'Ime', contact: 'Telefon ili imejl', country: 'Država', language: 'Željeni jezik' }
        },
        'sr-Cyrl': {
            code: 'sr-Cyrl', title: 'Пошаљите упит', intro: 'Оставите име и начин за контакт. Немојте слати медицинску документацију или податке о дијагнози.',
            labels: { name: 'Име и презиме *', contact: 'Телефон са међународним позивним бројем или имејл *', country: 'Држава *', language: 'Жељени језик *' },
            placeholders: { name: 'Ваше име и презиме', contact: '+381… или ime@example.com' },
            countries: { placeholder: 'Изаберите државу', BG: 'Бугарска', MK: 'Северна Македонија', RS: 'Србија', RO: 'Румунија', GB: 'Уједињено Краљевство', DE: 'Немачка', OTHER: 'Друга држава' },
            languages: { placeholder: 'Изаберите језик', bg: 'Бугарски', 'mk-MK': 'Македонски', 'sr-Latn': 'Српски (латиница)', 'sr-Cyrl': 'Српски (ћирилица)', 'ro-RO': 'Румунски', 'en-GB': 'Енглески', 'de-DE': 'Немачки' },
            consent: 'Прочитао/ла сам и прихватам', privacy: 'Политику приватности', submit: 'Пошаљите упит', sending: 'Слање…', sent: 'Послато ✓',
            note: 'Немојте слати медицинску документацију или податке о дијагнози путем овог обрасца. Након првог контакта, рецепција ће предложити посебан безбедан канал.',
            subject: 'Упит преко сајта — српски (ћирилица)', fromName: 'Сајт Полискан — образац',
            requiredName: 'Унесите име и презиме.', invalidContact: 'Унесите телефон са међународним позивним бројем или важећу имејл адресу.', requiredCountry: 'Изаберите државу.', requiredLanguage: 'Изаберите жељени језик.', requiredConsent: 'Прихватите политику приватности да бисте послали упит.',
            success: 'Хвала! Упит је примљен. Рецепција ће потврдити одговарајући термин и коначну цену пре путовања.',
            unavailable: 'Образац тренутно није доступан. Позовите +359 2 4517 680 или пишите на info@polyscan.bg.',
            failure: 'Упит није могао да буде послат. Позовите +359 2 4517 680 или пишите на info@polyscan.bg.',
            emailLabels: { name: 'Име', contact: 'Телефон или имејл', country: 'Држава', language: 'Жељени језик' }
        },
        'ro-RO': {
            code: 'ro-RO', title: 'Trimiteți o solicitare', intro: 'Lăsați numele și o metodă de contact. Nu trimiteți documente medicale sau informații despre diagnostic.',
            labels: { name: 'Nume și prenume *', contact: 'Telefon cu prefix internațional sau e-mail *', country: 'Țară *', language: 'Limba preferată *' },
            placeholders: { name: 'Numele și prenumele', contact: '+40… sau nume@example.com' },
            countries: { placeholder: 'Selectați țara', BG: 'Bulgaria', MK: 'Macedonia de Nord', RS: 'Serbia', RO: 'România', GB: 'Regatul Unit', DE: 'Germania', OTHER: 'Altă țară' },
            languages: { placeholder: 'Selectați limba', bg: 'Bulgară', 'mk-MK': 'Macedoneană', 'sr-Latn': 'Sârbă (alfabet latin)', 'sr-Cyrl': 'Sârbă (alfabet chirilic)', 'ro-RO': 'Română', 'en-GB': 'Engleză', 'de-DE': 'Germană' },
            consent: 'Am citit și accept', privacy: 'Politica de confidențialitate', submit: 'Trimiteți solicitarea', sending: 'Se trimite…', sent: 'Trimis ✓',
            note: 'Nu trimiteți documente medicale sau informații despre diagnostic prin acest formular. După primul contact, recepția vă va oferi un canal securizat separat.',
            subject: 'Solicitare prin site — română', fromName: 'Site-ul Polyscan — formular',
            requiredName: 'Introduceți numele și prenumele.', invalidContact: 'Introduceți un număr de telefon cu prefix internațional sau o adresă de e-mail validă.', requiredCountry: 'Selectați țara.', requiredLanguage: 'Selectați limba preferată.', requiredConsent: 'Acceptați politica de confidențialitate pentru a trimite solicitarea.',
            success: 'Vă mulțumim! Solicitarea a fost primită. Recepția va confirma data disponibilă și prețul final înainte de călătorie.',
            unavailable: 'Formularul nu este disponibil momentan. Sunați la +359 2 4517 680 sau scrieți la info@polyscan.bg.',
            failure: 'Solicitarea nu a putut fi trimisă. Sunați la +359 2 4517 680 sau scrieți la info@polyscan.bg.',
            emailLabels: { name: 'Nume', contact: 'Telefon sau e-mail', country: 'Țară', language: 'Limba preferată' }
        },
        'en-GB': {
            code: 'en-GB', title: 'Ask about an appointment', intro: 'Leave your name and contact details. Do not send medical records or diagnostic information.',
            labels: { name: 'Full name *', contact: 'Phone with country code or email *', country: 'Country *', language: 'Preferred language *' },
            placeholders: { name: 'Your full name', contact: '+44… or name@example.com' },
            countries: { placeholder: 'Select a country', BG: 'Bulgaria', MK: 'North Macedonia', RS: 'Serbia', RO: 'Romania', GB: 'United Kingdom', DE: 'Germany', OTHER: 'Another country' },
            languages: { placeholder: 'Select a language', bg: 'Bulgarian', 'mk-MK': 'Macedonian', 'sr-Latn': 'Serbian (Latin)', 'sr-Cyrl': 'Serbian (Cyrillic)', 'ro-RO': 'Romanian', 'en-GB': 'English', 'de-DE': 'German' },
            consent: 'I have read and accept the', privacy: 'Privacy Policy', submit: 'Send an enquiry', sending: 'Sending…', sent: 'Sent ✓',
            note: 'Do not send medical records or diagnostic information through this form. After initial contact, the reception team will offer a separate secure channel.',
            subject: 'Website enquiry — English', fromName: 'Polyscan website — enquiry form',
            requiredName: 'Enter your full name.', invalidContact: 'Enter a phone number with its country code or a valid email address.', requiredCountry: 'Select your country.', requiredLanguage: 'Select your preferred language.', requiredConsent: 'Accept the Privacy Policy to send your enquiry.',
            success: 'Thank you. Your enquiry has been received. The reception team will confirm an available appointment and the final price before you travel.',
            unavailable: 'The form is temporarily unavailable. Call +359 2 4517 680 or email info@polyscan.bg.',
            failure: 'Your enquiry could not be sent. Call +359 2 4517 680 or email info@polyscan.bg.',
            emailLabels: { name: 'Name', contact: 'Phone or email', country: 'Country', language: 'Preferred language' }
        },
        'de-DE': {
            code: 'de-DE', title: 'Termin anfragen', intro: 'Hinterlassen Sie Ihren Namen und eine Kontaktmöglichkeit. Bitte senden Sie keine medizinischen Unterlagen oder Diagnoseangaben.',
            labels: { name: 'Vor- und Nachname *', contact: 'Telefon mit Landesvorwahl oder E-Mail *', country: 'Land *', language: 'Bevorzugte Sprache *' },
            placeholders: { name: 'Ihr Vor- und Nachname', contact: '+49… oder name@example.com' },
            countries: { placeholder: 'Land auswählen', BG: 'Bulgarien', MK: 'Nordmazedonien', RS: 'Serbien', RO: 'Rumänien', GB: 'Vereinigtes Königreich', DE: 'Deutschland', OTHER: 'Anderes Land' },
            languages: { placeholder: 'Sprache auswählen', bg: 'Bulgarisch', 'mk-MK': 'Mazedonisch', 'sr-Latn': 'Serbisch (lateinische Schrift)', 'sr-Cyrl': 'Serbisch (kyrillische Schrift)', 'ro-RO': 'Rumänisch', 'en-GB': 'Englisch', 'de-DE': 'Deutsch' },
            consent: 'Ich habe die', privacy: 'Datenschutzerklärung', submit: 'Anfrage senden', sending: 'Wird gesendet…', sent: 'Gesendet ✓',
            note: 'Bitte senden Sie keine medizinischen Unterlagen oder Diagnoseangaben über dieses Formular. Nach dem ersten Kontakt bietet die Anmeldung einen separaten sicheren Übermittlungsweg an.',
            subject: 'Website-Anfrage — Deutsch', fromName: 'Polyscan-Website — Anfrageformular',
            requiredName: 'Bitte geben Sie Ihren Vor- und Nachnamen ein.', invalidContact: 'Geben Sie eine Telefonnummer mit Landesvorwahl oder eine gültige E-Mail-Adresse ein.', requiredCountry: 'Bitte wählen Sie Ihr Land aus.', requiredLanguage: 'Bitte wählen Sie Ihre bevorzugte Sprache aus.', requiredConsent: 'Akzeptieren Sie die Datenschutzerklärung, um die Anfrage zu senden.',
            success: 'Vielen Dank. Ihre Anfrage ist eingegangen. Die Anmeldung bestätigt vor Ihrer Reise einen verfügbaren Termin und den Endpreis.',
            unavailable: 'Das Formular ist derzeit nicht verfügbar. Rufen Sie +359 2 4517 680 an oder schreiben Sie an info@polyscan.bg.',
            failure: 'Ihre Anfrage konnte nicht gesendet werden. Rufen Sie +359 2 4517 680 an oder schreiben Sie an info@polyscan.bg.',
            emailLabels: { name: 'Name', contact: 'Telefon oder E-Mail', country: 'Land', language: 'Bevorzugte Sprache' }
        }
    };

    var FORM_COUNTRY_BY_LOCALE = { bg: 'BG', 'mk-MK': 'MK', 'sr-Latn': 'RS', 'sr-Cyrl': 'RS', 'ro-RO': 'RO', 'en-GB': 'GB', 'de-DE': 'DE' };
    var FORM_ALLOWED_COUNTRIES = ['BG', 'MK', 'RS', 'RO', 'GB', 'DE', 'OTHER'];

    document.querySelectorAll('form[data-form="request"]').forEach(function (form) {
        /* honeypot against bots (invisible to people) */
        var hp = document.createElement('input');
        hp.type = 'checkbox';
        hp.name = 'botcheck';
        hp.style.display = 'none';
        hp.tabIndex = -1;
        hp.setAttribute('aria-hidden', 'true');
        form.appendChild(hp);

        /* status line under the button */
        var status = document.createElement('div');
        status.className = 'f-status';
        status.setAttribute('role', 'status');
        form.appendChild(status);

        var params = new URLSearchParams(window.location.search);
        var requestedLocale = params.get('lang');
        if (!requestedLocale) {
            var documentLocale = (document.documentElement.getAttribute('lang') || 'bg').toLowerCase();
            var documentLocaleAliases = {
                'bg-bg': 'bg',
                'mk': 'mk-MK',
                'mk-mk': 'mk-MK',
                'sr': 'sr-Cyrl',
                'sr-latn': 'sr-Latn',
                'sr-cyrl': 'sr-Cyrl',
                'ro': 'ro-RO',
                'ro-ro': 'ro-RO',
                'en': 'en-GB',
                'en-gb': 'en-GB',
                'de': 'de-DE',
                'de-de': 'de-DE'
            };
            requestedLocale = documentLocaleAliases[documentLocale] || documentLocale;
        }
        var locale = FORM_COPY[requestedLocale]
            ? requestedLocale
            : 'bg';
        var copy = FORM_COPY[locale];
        var formCard = form.closest('.form-card');
        if (formCard) {
            formCard.setAttribute('lang', copy.code);
            var title = formCard.querySelector('[data-form-title]');
            var intro = formCard.querySelector('[data-form-intro]');
            if (title) title.textContent = copy.title;
            if (intro) intro.textContent = copy.intro;
        }
        form.querySelectorAll('[data-form-label]').forEach(function (el) {
            var key = el.getAttribute('data-form-label');
            if (copy.labels[key]) el.textContent = copy.labels[key];
        });
        form.querySelectorAll('[data-form-placeholder]').forEach(function (el) {
            var key = el.getAttribute('data-form-placeholder');
            if (copy.placeholders[key]) el.setAttribute('placeholder', copy.placeholders[key]);
        });
        form.querySelectorAll('[data-form-option]').forEach(function (el) {
            var key = el.getAttribute('data-form-option');
            var value = key.indexOf('country-') === 0
                ? copy.countries[key.slice(8)]
                : copy.languages[key.slice(9)];
            if (value) el.textContent = value;
        });
        var consentText = form.querySelector('[data-form-consent]');
        var privacyLink = form.querySelector('[data-form-privacy-link]');
        var submitButton = form.querySelector('[data-form-submit]');
        var formNote = form.querySelector('[data-form-note]');
        if (consentText) consentText.textContent = copy.consent;
        if (privacyLink) privacyLink.textContent = copy.privacy;
        if (submitButton) submitButton.textContent = copy.submit;
        if (formNote) formNote.textContent = copy.note;
        form.setAttribute('data-subject', copy.subject);

        var nameField = form.querySelector('input[name="name"]');
        var contactField = form.querySelector('input[name="contact"]');
        var countryField = form.querySelector('select[name="country"]');
        var languageField = form.querySelector('select[name="preferred_language"]');
        var consentField = form.querySelector('input[name="consent"]');
        form.noValidate = true;
        var defaultCountry = FORM_COUNTRY_BY_LOCALE[locale] || 'BG';
        var requestedCountry = (params.get('country') || '').toUpperCase();
        if (countryField && FORM_ALLOWED_COUNTRIES.indexOf(requestedCountry) !== -1) countryField.value = requestedCountry;
        else if (countryField && locale !== 'bg') countryField.value = defaultCountry;
        if (languageField) languageField.value = locale;
        if (form.querySelector('[data-form-option="country-placeholder"]')) form.querySelector('[data-form-option="country-placeholder"]').textContent = copy.countries.placeholder;
        if (form.querySelector('[data-form-option="language-placeholder"]')) form.querySelector('[data-form-option="language-placeholder"]').textContent = copy.languages.placeholder;

        function setStatus(kind, message) {
            status.className = 'f-status' + (kind ? ' ' + kind : '');
            status.textContent = message || '';
            status.setAttribute('role', kind === 'err' ? 'alert' : 'status');
        }
        function validContact(value) {
            var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
            var phonePattern = /^\+[\d\s().-]+$/;
            var digits = value.replace(/\D/g, '').length;
            if (value.indexOf('@') !== -1) return emailPattern.test(value);
            return phonePattern.test(value) && digits >= 7 && digits <= 15;
        }
        function markInvalid(field, invalid) {
            if (!field) return;
            if (invalid) field.setAttribute('aria-invalid', 'true');
            else field.removeAttribute('aria-invalid');
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var btn = form.querySelector('button[type="submit"]');
            if (!btn || !nameField || !contactField || !countryField || !languageField || !consentField) return;
            var name = nameField.value.trim();
            var contact = contactField.value.trim();
            var errors = [];
            var fields = [nameField, contactField, countryField, languageField, consentField];
            fields.forEach(function (field) { markInvalid(field, false); });
            if (!name) { errors.push(copy.requiredName); markInvalid(nameField, true); }
            if (!validContact(contact)) { errors.push(copy.invalidContact); markInvalid(contactField, true); }
            if (!countryField.value) { errors.push(copy.requiredCountry); markInvalid(countryField, true); }
            if (!languageField.value) { errors.push(copy.requiredLanguage); markInvalid(languageField, true); }
            if (!consentField.checked) { errors.push(copy.requiredConsent); markInvalid(consentField, true); }
            if (errors.length) {
                setStatus('err', errors.join(' '));
                var firstInvalid = form.querySelector('[aria-invalid="true"]');
                if (firstInvalid) firstInvalid.focus();
                return;
            }
            var selectedCountry = countryField.options[countryField.selectedIndex];
            var selectedLanguage = languageField.options[languageField.selectedIndex];
            var original = btn.innerHTML;

            /* Do not place form data in a mailto URL if delivery is unavailable. */
            if (!WEB3FORMS_KEY) {
                setStatus('err', copy.unavailable);
                return;
            }

            btn.disabled = true;
            btn.textContent = copy.sending;
            setStatus('', '');

            var payload = {
                access_key: WEB3FORMS_KEY,
                subject: copy.subject,
                from_name: copy.fromName,
                name: name,
                contact: contact,
                country: countryField.value + ' — ' + (selectedCountry ? selectedCountry.textContent.trim() : ''),
                preferred_language: languageField.value + ' — ' + (selectedLanguage ? selectedLanguage.textContent.trim() : ''),
                privacy_notice_accepted: copy.consent + ' ' + copy.privacy,
                privacy_notice_version: '2026-12-07',
                botcheck: hp.checked ? '1' : ''
            };
            payload.message = copy.emailLabels.name + ': ' + name + '\n' +
                copy.emailLabels.contact + ': ' + contact + '\n' +
                copy.emailLabels.country + ': ' + payload.country + '\n' +
                copy.emailLabels.language + ': ' + payload.preferred_language + '\n' +
                copy.privacy + ': ' + copy.consent + '\n' +
                'Privacy notice version: ' + payload.privacy_notice_version;
            if (contact.indexOf('@') !== -1) {
                payload.email = contact;
                payload.replyto = contact;
            }

            fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(payload),
                cache: 'no-store',
                credentials: 'omit',
                referrerPolicy: 'no-referrer'
            }).then(function (r) { return r.json(); }).then(function (data) {
                if (data && data.success) {
                    btn.textContent = copy.sent;
                    btn.style.background = '#1c7a4d';
                    btn.style.color = '#fff';
                    setStatus('ok', copy.success);
                    form.reset();
                    if (languageField) languageField.value = locale;
                    setTimeout(function () {
                        btn.disabled = false;
                        btn.innerHTML = original;
                        btn.style.background = '';
                        btn.style.color = '';
                        if (countryField) countryField.value = '';
                    }, 5000);
                } else {
                    throw new Error((data && data.message) || 'error');
                }
            }).catch(function () {
                btn.disabled = false;
                btn.innerHTML = original;
                setStatus('err', copy.failure);
            });
        });
        form.addEventListener('input', function (e) {
            if (e.target && e.target.getAttribute('aria-invalid') === 'true') markInvalid(e.target, false);
        });
        form.addEventListener('change', function (e) {
            if (e.target && e.target.getAttribute('aria-invalid') === 'true') markInvalid(e.target, false);
        });
    });

    /* Keep the separate examination enquiry form on its existing flow. */
    document.querySelectorAll('form[data-form]:not([data-form="request"])').forEach(function (form) {
        var hp = document.createElement('input');
        hp.type = 'checkbox';
        hp.name = 'botcheck';
        hp.style.display = 'none';
        hp.tabIndex = -1;
        hp.setAttribute('aria-hidden', 'true');
        form.appendChild(hp);

        var status = document.createElement('div');
        status.className = 'f-status';
        status.setAttribute('role', 'status');
        form.appendChild(status);

        function setLegacyStatus(kind, html) {
            status.className = 'f-status' + (kind ? ' ' + kind : '');
            status.innerHTML = html || '';
        }
        function fieldLabel(el) {
            var lbl = form.querySelector('label[for="' + el.id + '"]');
            var txt = lbl ? lbl.textContent.replace(/\s*\*\s*$/, '') : el.name;
            return txt.trim();
        }
        function collect() {
            var lines = [];
            form.querySelectorAll('input[name], select[name], textarea[name]').forEach(function (el) {
                if (el.type === 'checkbox' || el.type === 'submit' || el.name === 'botcheck') return;
                var v = el.value.trim();
                if (!v) return;
                if (el.tagName === 'SELECT') {
                    var opt = el.options[el.selectedIndex];
                    v = opt ? opt.textContent.trim() : v;
                }
                lines.push(fieldLabel(el) + ': ' + v);
            });
            return lines;
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var btn = form.querySelector('button[type="submit"]');
            if (!btn) return;
            var subject = form.getAttribute('data-subject') || 'Запитване от сайта';
            var lines = collect();
            var emailField = form.querySelector('input[type="email"]');
            var original = btn.innerHTML;
            if (!WEB3FORMS_KEY) {
                var body = lines.join('\n') + '\n\n— изпратено от формата в сайта';
                window.location.href = 'mailto:' + FORM_INBOX +
                    '?subject=' + encodeURIComponent(subject) +
                    '&body=' + encodeURIComponent(body);
                setLegacyStatus('ok', 'Отворихме вашата пощенска програма с готово писмо — просто натиснете „Изпрати“. Ако нищо не се отвори, пишете ни директно на <a href="mailto:' + FORM_INBOX + '">' + FORM_INBOX + '</a> или се обадете на <a href="tel:024517680">02 4517 680</a>.');
                return;
            }
            btn.disabled = true;
            btn.innerHTML = 'Изпращане…';
            setLegacyStatus('', '');
            var payload = {
                access_key: WEB3FORMS_KEY,
                subject: subject,
                from_name: 'Сайт Полискан — форма',
                botcheck: hp.checked ? '1' : ''
            };
            lines.forEach(function (line) {
                var idx = line.indexOf(': ');
                payload[line.slice(0, idx)] = line.slice(idx + 2);
            });
            if (emailField && emailField.value.trim()) payload.replyto = emailField.value.trim();
            fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(payload)
            }).then(function (r) { return r.json(); }).then(function (data) {
                if (data && data.success) {
                    btn.innerHTML = 'Изпратено ✓';
                    btn.style.background = '#1c7a4d';
                    btn.style.color = '#fff';
                    setLegacyStatus('ok', 'Благодарим! Заявката е изпратена — ще се свържем с вас в рамките на работния ден.');
                    form.reset();
                    setTimeout(function () {
                        btn.disabled = false;
                        btn.innerHTML = original;
                        btn.style.background = '';
                        btn.style.color = '';
                    }, 5000);
                } else {
                    throw new Error((data && data.message) || 'error');
                }
            }).catch(function () {
                btn.disabled = false;
                btn.innerHTML = original;
                setLegacyStatus('err', 'Заявката не можа да бъде изпратена. Моля, обадете ни се на <a href="tel:024517680">02 4517 680</a> или пишете на <a href="mailto:' + FORM_INBOX + '">' + FORM_INBOX + '</a>.');
            });
        });
    });

    /* current year */
    document.querySelectorAll('[data-year]').forEach(function (el) {
        el.textContent = new Date().getFullYear();
    });

    /* ================= EXTRA DYNAMISM ================= */
    var FINE = window.matchMedia('(pointer: fine)').matches;

    /* scroll progress bar */
    var pbar = document.createElement('div');
    pbar.className = 'progress-bar';
    pbar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(pbar);
    var pbTick = false;
    function updPbar() {
        var h = document.documentElement;
        var max = h.scrollHeight - h.clientHeight;
        pbar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
        pbTick = false;
    }
    window.addEventListener('scroll', function () {
        if (!pbTick) { requestAnimationFrame(updPbar); pbTick = true; }
    }, { passive: true });
    updPbar();

    /* header hides on scroll down, returns on scroll up */
    var lastY = window.scrollY;
    window.addEventListener('scroll', function () {
        if (!header) return;
        var y = window.scrollY;
        var menuOpen = mnav && mnav.classList.contains('open');
        if (menuOpen || y < 350 || y < lastY - 4) header.classList.remove('hide');
        else if (y > lastY + 4) header.classList.add('hide');
        lastY = y;
    }, { passive: true });

    /* hero slideshow with clickable dots */
    var slides = document.querySelectorAll('.hero .hero-bg');
    var dots = document.querySelectorAll('.hero-dots i');
    if (slides.length > 1) {
        var cur = 0, timer = null;
        function go(n) {
            slides[cur].classList.remove('on');
            if (dots[cur]) dots[cur].classList.remove('on');
            cur = (n + slides.length) % slides.length;
            slides[cur].classList.add('on');
            if (dots[cur]) dots[cur].classList.add('on');
        }
        function play() {
            if (RM) return;
            timer = setInterval(function () { go(cur + 1); }, 6500);
        }
        dots.forEach(function (d, i) {
            d.addEventListener('click', function () {
                go(i);
                if (timer) { clearInterval(timer); play(); }
            });
        });
        play();
    }

    /* hero title: word-by-word entrance */
    var heroH1 = document.querySelector('.hero h1');
    if (heroH1 && !RM) {
        heroH1.style.animation = 'none';
        heroH1.style.opacity = '1';
        var wi = 0;
        Array.prototype.slice.call(heroH1.childNodes).forEach(function (node) {
            var frag = document.createDocumentFragment();
            if (node.nodeType === 3) {
                node.textContent.split(/(\s+)/).forEach(function (piece) {
                    if (!piece.trim()) { frag.appendChild(document.createTextNode(piece)); return; }
                    var w = document.createElement('span');
                    w.className = 'w';
                    w.textContent = piece;
                    w.style.animationDelay = (0.15 + wi * 0.07) + 's';
                    wi++;
                    frag.appendChild(w);
                });
            } else if (node.nodeType === 1) {
                var w2 = document.createElement('span');
                w2.className = 'w';
                w2.style.animationDelay = (0.15 + wi * 0.07) + 's';
                wi++;
                w2.appendChild(node.cloneNode(true));
                frag.appendChild(w2);
            }
            heroH1.replaceChild(frag, node);
        });
    }

    /* ambient floating blobs */
    function addBlob(parent, cls, cssText) {
        if (!parent || RM) return;
        var b = document.createElement('div');
        b.className = 'blob ' + cls;
        b.setAttribute('aria-hidden', 'true');
        b.style.cssText = cssText;
        parent.appendChild(b);
    }
    var heroEl = document.querySelector('.hero');
    if (heroEl) {
        addBlob(heroEl, 'blob-a', 'width:430px;height:430px;right:-70px;top:6%;background:radial-gradient(circle, rgba(140,160,182,.22), transparent 70%);');
        addBlob(heroEl, 'blob-b', 'width:540px;height:540px;left:-150px;bottom:-12%;background:radial-gradient(circle, rgba(96,116,224,.2), transparent 70%);');
    }

    /* magnetic buttons + 3D card tilt (desktop, motion-friendly only) */
    if (FINE && !RM) {
        document.querySelectorAll('.btn').forEach(function (btn) {
            btn.addEventListener('mousemove', function (e) {
                var r = btn.getBoundingClientRect();
                var dx = (e.clientX - r.left - r.width / 2) / (r.width / 2);
                var dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
                btn.style.transform = 'translate(' + (dx * 5).toFixed(1) + 'px,' + (dy * 4).toFixed(1) + 'px)';
            });
            btn.addEventListener('mouseleave', function () { btn.style.transform = ''; });
        });
        document.querySelectorAll('.cards .card').forEach(function (card) {
            card.addEventListener('mousemove', function (e) {
                var r = card.getBoundingClientRect();
                var rx = ((e.clientY - r.top) / r.height - 0.5) * -7;
                var ry = ((e.clientX - r.left) / r.width - 0.5) * 7;
                card.classList.add('tilting');
                card.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-6px)';
            });
            card.addEventListener('mouseleave', function () {
                card.classList.remove('tilting');
                card.style.transform = '';
            });
        });
    }
    /* ================= MODERN DYNAMISM v2 ================= */

    /* aurora gradient meshes in dark bands */
    if (!RM) {
        document.querySelectorAll('.s-navy, .page-hero, .site-footer').forEach(function (el) {
            if (el.querySelector('.aur')) return;
            el.classList.add('aur-host');
            var a = document.createElement('div');
            a.className = 'aur';
            a.setAttribute('aria-hidden', 'true');
            a.innerHTML = '<i></i><i></i><i></i>';
            var bgs = el.querySelectorAll(':scope > .hero-bg');
            if (bgs.length) { bgs[bgs.length - 1].after(a); } else { el.insertBefore(a, el.firstChild); }
        });
    }

    /* film grain overlay */
    if (!RM) {
        var gr = document.createElement('div');
        gr.className = 'grain';
        gr.setAttribute('aria-hidden', 'true');
        document.body.appendChild(gr);
    }

    /* cursor glow + card spotlight (fine pointers only) */
    if (FINE && !RM) {
        var glow = document.createElement('div');
        glow.className = 'cursor-glow';
        glow.setAttribute('aria-hidden', 'true');
        document.body.appendChild(glow);
        var mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, sc = 1, tsc = 1, vis = false;
        document.addEventListener('mousemove', function (e) {
            mx = e.clientX; my = e.clientY;
            var t = e.target.closest && e.target.closest('a, button, .btn, input, select, textarea, label, .hero-dots i');
            tsc = t ? 1.7 : 1;
            if (!vis) { vis = true; glow.style.opacity = '1'; }
            var c = e.target.closest && e.target.closest('.card');
            if (c) {
                var r = c.getBoundingClientRect();
                c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                c.style.setProperty('--my', (e.clientY - r.top) + 'px');
            }
        }, { passive: true });
        document.addEventListener('mouseleave', function () { glow.style.opacity = '0'; vis = false; });
        (function loop() {
            cx += (mx - cx) * .14; cy += (my - cy) * .14; sc += (tsc - sc) * .18;
            glow.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
            requestAnimationFrame(loop);
        })();
    }

    /* preloader — once per tab session, max 1.5s */
    if (!RM && !sessionStorage.getItem('plSeen')) {
        var pl = document.createElement('div');
        pl.className = 'preloader';
        pl.setAttribute('aria-hidden', 'true');
        pl.innerHTML = '<div class="pl-mark"><img src="assets/img/logo.png" alt=""></div><div class="pl-txt">Полискан</div>';
        document.body.appendChild(pl);
        document.body.style.overflow = 'hidden';
        var plDone = function () {
            if (pl.classList.contains('done')) return;
            pl.classList.add('done');
            document.body.style.overflow = '';
            try { sessionStorage.setItem('plSeen', '1'); } catch (e) {}
            setTimeout(function () { pl.remove(); }, 700);
        };
        var plT = setTimeout(plDone, 1500);
        window.addEventListener('load', function () { clearTimeout(plT); setTimeout(plDone, 350); });
    }

    /* live open/closed badge — Пон–Пет 8:00–15:00 */
    (function () {
        var hs = document.querySelector('.header-side');
        if (!hs) return;
        var d = new Date(), day = d.getDay(), mins = d.getHours() * 60 + d.getMinutes();
        var open = day >= 1 && day <= 5 && mins >= 480 && mins < 900;
        var lb = document.createElement('span');
        lb.className = 'live-badge ' + (open ? 'lb-on' : 'lb-off');
        lb.title = 'Работно време: Понеделник – Петък, 8:00 – 15:00';
        lb.innerHTML = '<span class="lb-dot"></span>' + (open ? 'Отворено сега' : 'Затворено сега');
        hs.insertBefore(lb, hs.firstChild);
        var mf = document.querySelector('.mnav-foot');
        if (mf) { mf.insertBefore(lb.cloneNode(true), mf.firstChild); }
    })();

    /* masked rise for section titles */
    if (!RM) {
        var sts = document.querySelectorAll('.section-title');
        sts.forEach(function (t) {
            if (t.querySelector('.stm-i')) return;
            t.innerHTML = '<span class="stm"><span class="stm-i">' + t.innerHTML + '</span></span>';
        });
        if ('IntersectionObserver' in window) {
            var io2 = new IntersectionObserver(function (es) {
                es.forEach(function (en) {
                    if (en.isIntersecting) { en.target.classList.add('stm-on'); io2.unobserve(en.target); }
                });
            }, { threshold: .35 });
            sts.forEach(function (t) { io2.observe(t); });
        } else {
            sts.forEach(function (t) { t.classList.add('stm-on'); });
        }
    }

    /* hero content parallax fade on scroll */
    var heroC = document.querySelector('.hero .container');
    if (heroC && !RM) {
        var hfTick = false;
        var heroFade = function () {
            var y = window.scrollY;
            if (y < window.innerHeight) {
                heroC.style.transform = 'translateY(' + (y * .16).toFixed(1) + 'px)';
                heroC.style.opacity = Math.max(0, 1 - y / 750).toFixed(3);
            }
            hfTick = false;
        };
        window.addEventListener('scroll', function () {
            if (!hfTick) { hfTick = true; requestAnimationFrame(heroFade); }
        }, { passive: true });
    }
    /* ================= CONTINUOUS DIRECTIONAL SCROLL-FADE =================
       Elements fade out through the edge they leave and fade in from the
       edge they enter — continuously, in both scroll directions. */
    if (!RM) {
        var sfEls = Array.prototype.slice.call(document.querySelectorAll('.reveal')).filter(function (el) {
            return !el.closest('.hero') && !el.closest('.site-header') && !el.closest('.mnav');
        });
        var sfTick = false;
        var sfUpdate = function () {
            var vh = window.innerHeight;
            var zTop = vh * 0.22, zBot = vh * 0.24;
            for (var i = 0; i < sfEls.length; i++) {
                var el = sfEls[i];
                var r = el.getBoundingClientRect();
                if (r.top > vh + 140 || r.bottom < -140) continue;
                if (r.height > vh * 0.62) {
                    if (el.style.opacity !== '') { el.style.opacity = ''; el.style.transform = ''; }
                    continue;
                }
                var fB = Math.min(1, Math.max(0, (vh - r.top) / zBot));
                var fT = Math.min(1, Math.max(0, r.bottom / zTop));
                var op = Math.min(fB, fT);
                op = op * op * (3 - 2 * op);
                op = Math.pow(op, 1.35);
                el.style.opacity = op.toFixed(3);
                if (el.classList.contains('card')) continue; /* 3D tilt owns card transforms */
                var ty = 0;
                if (fB < 1) ty = (1 - fB) * 42;
                else if (fT < 1) ty = -(1 - fT) * 42;
                var sc = 0.965 + 0.035 * op;
                el.style.transform = (Math.abs(ty) > .4 || sc < .999)
                    ? 'translateY(' + ty.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')'
                    : '';
            }
            sfTick = false;
        };
        var sfReq = function () {
            if (!sfTick) { sfTick = true; requestAnimationFrame(sfUpdate); }
        };
        window.addEventListener('scroll', sfReq, { passive: true });
        window.addEventListener('resize', sfReq);
        setInterval(function () { if (!document.hidden) sfReq(); }, 900);
        sfUpdate();
    }
})();
