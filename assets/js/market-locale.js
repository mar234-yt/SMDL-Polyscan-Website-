(function () {
    'use strict';

    var supportedMarkets = {
        bg: {
            locale: 'bg-BG',
            directory: '',
            ariaLabel: 'Предложение за език',
            message: 'Вашият браузър предпочита български. Искате ли да видите тази страница на български?',
            contactMessage: 'Вашият браузър предпочита български. Искате ли да използвате формата за контакт на български?',
            action: 'Отвори страницата на български',
            contactAction: 'Отвори формата на български'
        },
        en: {
            locale: 'en-GB',
            directory: '/en',
            ariaLabel: 'Language suggestion',
            message: 'Your browser prefers English. Would you like to view this page in English?',
            contactMessage: 'Your browser prefers English. Would you like to use the contact form in English?',
            action: 'View English page',
            contactAction: 'Use English on the contact form',
            stay: 'Stay in Bulgarian'
        },
        de: {
            locale: 'de-DE',
            directory: '/de',
            ariaLabel: 'Sprachvorschlag',
            message: 'Ihr Browser bevorzugt Deutsch. Möchten Sie diese Seite auf Deutsch lesen?',
            contactMessage: 'Ihr Browser bevorzugt Deutsch. Möchten Sie das Kontaktformular auf Deutsch nutzen?',
            action: 'Deutsche Seite öffnen',
            contactAction: 'Kontaktformular auf Deutsch öffnen',
            stay: 'Auf Bulgarisch bleiben'
        },
        ro: {
            locale: 'ro-RO',
            directory: '/ro',
            ariaLabel: 'Sugestie de limbă',
            message: 'Browserul dumneavoastră preferă limba română. Doriți să vedeți această pagină în română?',
            contactMessage: 'Browserul dumneavoastră preferă limba română. Doriți să folosiți formularul de contact în română?',
            action: 'Deschideți pagina în română',
            contactAction: 'Folosiți formularul în română',
            stay: 'Rămâneți pe pagina în bulgară'
        },
        mk: {
            locale: 'mk-MK',
            directory: '/mk',
            ariaLabel: 'Предлог за јазик',
            message: 'Вашиот прелистувач користи македонски. Дали сакате да ја видите оваа страница на македонски?',
            contactMessage: 'Вашиот прелистувач користи македонски. Дали сакате контакт-формуларот да го пополните на македонски?',
            action: 'Отвори ја страницата на македонски',
            contactAction: 'Користи го формуларот на македонски',
            stay: 'Остани на бугарски'
        },
        'sr-cyrl': {
            locale: 'sr-Cyrl',
            directory: '/sr',
            ariaLabel: 'Предлог језика',
            message: 'Изгледа да ваш прегледач користи српски. Желите ли ову страницу на српском (ћирилица)?',
            contactMessage: 'Изгледа да ваш прегледач користи српски. Желите ли образац за контакт на српском (ћирилица)?',
            action: 'Отвори страницу на српском (ћирилица)',
            contactAction: 'Користи образац на српском (ћирилица)',
            stay: 'Остани на бугарском'
        }
    };

    function normalizeLocale(value) {
        return String(value || '').replace(/_/g, '-').toLowerCase();
    }

    function marketForLocale(value) {
        var normalized = normalizeLocale(value);
        var parts = normalized.split('-');
        var language = parts[0];
        if (language === 'bg') return 'bg';
        if (language === 'sr') return 'sr-cyrl';
        if (language === 'en' || language === 'de' || language === 'ro' || language === 'mk') return language;
        return null;
    }

    function preferredMarket() {
        var languages = Array.isArray(navigator.languages) && navigator.languages.length
            ? navigator.languages
            : [navigator.language];
        for (var i = 0; i < languages.length; i += 1) {
            var market = marketForLocale(languages[i]);
            if (market) return market;
        }
        return null;
    }

    window.PolyscanLocale = {
        preferredMarket: function () {
            return preferredMarket();
        },
        preferredLocale: function () {
            var market = preferredMarket();
            return market ? supportedMarkets[market].locale : null;
        }
    };

    function suggestionPage() {
        var path = window.location.pathname.replace(/\\/g, '/');
        if (path === '/' || path === '/index.html' || /^\/(?:mk|sr|ro|en|de)\/?$/i.test(path)) return 'index.html';
        var match = path.match(/^\/(?:(?:mk|sr|ro|en|de)\/)?(index|examinations|patient-info|team|mim-software|privacy-policy|contact)\.html$/i);
        return match ? match[1].toLowerCase() + '.html' : null;
    }

    function currentPageMarket() {
        return marketForLocale(document.documentElement.getAttribute('lang')) || 'bg';
    }

    function saveManualChoice(market) {
        try {
            window.sessionStorage.setItem('polyscan-language-choice', market);
        } catch (error) {
            // Language switching still works when storage is unavailable.
        }
    }

    function getManualChoice() {
        try {
            return window.sessionStorage.getItem('polyscan-language-choice');
        } catch (error) {
            return null;
        }
    }

    function marketForPath(path) {
        var match = String(path || '').match(/^\/(mk|sr|ro|en|de)(?:\/|$)/i);
        return match ? marketForLocale(match[1]) : 'bg';
    }

    function bindLanguageSwitchLinks() {
        Array.prototype.forEach.call(document.querySelectorAll('.site-language-menu a'), function (link) {
            link.addEventListener('click', function () {
                var target = new URL(link.href, window.location.href);
                saveManualChoice(marketForPath(target.pathname));
            });
        });
    }

    function stayLabel(market) {
        var labels = {
            bg: 'Останете на български',
            mk: 'Остани на македонски',
            'sr-cyrl': 'Останите на српском',
            ro: 'Rămâneți în română',
            en: 'Stay in English',
            de: 'Auf Deutsch bleiben'
        };
        return labels[market] || labels.bg;
    }

    function hasExplicitLanguageChoice() {
        var requested = normalizeLocale(new URLSearchParams(window.location.search).get('lang'));
        if (requested === 'bg') return true;
        return Object.keys(supportedMarkets).some(function (market) {
            return normalizeLocale(supportedMarkets[market].locale) === requested;
        });
    }

    function createSuggestion(market, page, currentMarket) {
        var copy = supportedMarkets[market];
        var banner = document.createElement('aside');
        banner.className = 'market-locale-banner';
        banner.setAttribute('role', 'region');
        banner.setAttribute('aria-label', copy.ariaLabel);
        banner.setAttribute('aria-live', 'polite');
        banner.setAttribute('lang', copy.locale);

        var message = document.createElement('p');
        message.textContent = page === 'contact.html' ? copy.contactMessage : copy.message;

        var link = document.createElement('a');
        link.className = 'market-locale-action';
        link.href = copy.directory + '/' + page;
        link.textContent = page === 'contact.html' ? copy.contactAction : copy.action;

        var dismiss = document.createElement('button');
        dismiss.className = 'market-locale-dismiss';
        dismiss.type = 'button';
        dismiss.textContent = stayLabel(currentMarket);
        dismiss.addEventListener('click', function () {
            saveManualChoice(currentMarket);
            banner.remove();
        });
        link.addEventListener('click', function () { saveManualChoice(market); });

        banner.appendChild(message);
        banner.appendChild(link);
        banner.appendChild(dismiss);
        document.body.insertBefore(banner, document.body.firstChild);
    }

    bindLanguageSwitchLinks();
    var page = suggestionPage();
    if (!page || hasExplicitLanguageChoice()) return;
    var market = preferredMarket();
    var currentMarket = currentPageMarket();
    if (getManualChoice() === currentMarket) return;
    if (market && supportedMarkets[market] && market !== currentMarket) createSuggestion(market, page, currentMarket);
}());
