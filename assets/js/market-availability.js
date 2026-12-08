(function () {
    'use strict';

    var labels = {
        'en-GB': 'A confirmed open slot is available for {date} (Sofia time). Ask the registration team to confirm your appointment and final price before you travel.',
        'de-DE': 'Ein bestätigter freier Termin ist am {date} (Sofiaer Ortszeit) verfügbar. Lassen Sie Termin und Endpreis vor der Reise von der Anmeldung bestätigen.',
        'ro-RO': 'Există un loc disponibil confirmat pentru {date} (ora Sofiei). Cereți registraturii să confirme programarea și prețul final înainte de călătorie.',
        'sr-Latn': 'Potvrđen slobodan termin dostupan je {date} (po vremenu u Sofiji). Pre puta zatražite od registrature potvrdu termina i konačne cene.',
        'sr-Cyrl': 'Потврђен слободан термин доступан је {date} (по времену у Софији). Пре пута затражите од регистратуре потврду термина и коначне цене.',
        'mk-MK': 'Потврден слободен термин има на {date} (по време во Софија). Пред патувањето побарајте од регистратурата да ги потврди терминот и конечната цена.'
    };

    function sofiaDate(now) {
        var parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Europe/Sofia',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).formatToParts(now);
        var values = {};
        parts.forEach(function (part) {
            if (part.type !== 'literal') values[part.type] = part.value;
        });
        return values.year + '-' + values.month + '-' + values.day;
    }

    function isIsoDate(value) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
        var date = new Date(value + 'T12:00:00Z');
        return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }

    function displayDate(value, locale) {
        var date = new Date(value + 'T12:00:00Z');
        return new Intl.DateTimeFormat(locale, {
            timeZone: 'Europe/Sofia',
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }).format(date);
    }

    function showSlot(element, date) {
        var locale = element.getAttribute('lang') || document.documentElement.lang || 'en-GB';
        var message = labels[locale] || labels['en-GB'];
        element.textContent = message.replace('{date}', displayDate(date, locale));
        element.hidden = false;

        function expireWhenSofiaDatePasses() {
            if (date < sofiaDate(new Date())) {
                element.hidden = true;
                element.textContent = '';
                return;
            }
            window.setTimeout(expireWhenSofiaDatePasses, 60 * 1000);
        }

        window.setTimeout(expireWhenSofiaDatePasses, 60 * 1000);
        document.addEventListener('visibilitychange', function () {
            if (!document.hidden && date < sofiaDate(new Date())) {
                element.hidden = true;
                element.textContent = '';
            }
        });
    }

    function loadAvailability() {
        var slots = document.querySelectorAll('[data-market-availability]');
        if (!slots.length || !window.fetch || !window.Intl) return;

        fetch('/availability.json?cache=' + Date.now(), { cache: 'no-store' })
            .then(function (response) {
                if (!response.ok) throw new Error('Availability settings unavailable');
                return response.json();
            })
            .then(function (settings) {
                var appointmentDate = settings && settings.appointmentDateSofia;
                if (typeof appointmentDate !== 'string' || !isIsoDate(appointmentDate)) return;
                if (appointmentDate < sofiaDate(new Date())) return;
                slots.forEach(function (slot) { showSlot(slot, appointmentDate); });
            })
            .catch(function () {
                // Availability is intentionally hidden when the static setting cannot be read.
            });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadAvailability, { once: true });
    } else {
        loadAvailability();
    }
}());
