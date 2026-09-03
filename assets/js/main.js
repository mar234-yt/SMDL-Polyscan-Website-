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

    /* ---------- forms: real delivery via Web3Forms ----------
       1) Go to https://web3forms.com (free), enter the clinic email
          (info@polyscan.bg) and copy the Access Key they send you.
       2) Paste it below between the quotes — done. Every form on the
          site will then arrive as an email in that inbox.
       Until a key is set, the form falls back to opening the visitor's
       mail app with the request pre-filled, so nothing is ever lost. */
    var WEB3FORMS_KEY = '9930175e-03d7-4f5e-a870-5ff87d0f319f'; /* <-- paste the access key here */
    var FORM_INBOX = 'info@polyscan.bg';

    document.querySelectorAll('form[data-form]').forEach(function (form) {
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

        function setStatus(kind, html) {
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

            /* fallback: no key configured yet — hand off to the visitor's mail app */
            if (!WEB3FORMS_KEY) {
                var body = lines.join('\n') + '\n\n— изпратено от формата в сайта';
                window.location.href = 'mailto:' + FORM_INBOX +
                    '?subject=' + encodeURIComponent(subject) +
                    '&body=' + encodeURIComponent(body);
                setStatus('ok', 'Отворихме вашата пощенска програма с готово писмо — просто натиснете „Изпрати“. Ако нищо не се отвори, пишете ни директно на <a href="mailto:' + FORM_INBOX + '">' + FORM_INBOX + '</a> или се обадете на <a href="tel:024517680">02 4517 680</a>.');
                return;
            }

            btn.disabled = true;
            btn.innerHTML = 'Изпращане…';
            setStatus('', '');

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
                    setStatus('ok', 'Благодарим! Заявката е изпратена — ще се свържем с вас в рамките на работния ден.');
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
                setStatus('err', 'Заявката не можа да бъде изпратена. Моля, обадете ни се на <a href="tel:024517680">02 4517 680</a> или пишете на <a href="mailto:' + FORM_INBOX + '">' + FORM_INBOX + '</a>.');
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
