/*!
 * Pawvelle | Luxury Pet Boutique & Grooming HTML Template
 * main.js, plain JavaScript, no dependencies
 *
 * Contents
 *  1. Core: helpers, preloader, entrance animations, back to top
 *  2. Header: dropdown toggles, overlays (search, account) and the mobile menu
 *  3. Accordion (FAQ): one answer open at a time per accordion
 *  4. Lightbox: links with data-lightbox open their image full screen; arrows move within the group
 *  5. Forms: front-end validation and a confirmation message (connect them to your own backend)
 *  6. Announcement bar: one message at a time
 *  7. Hero: velvet swatches switch the photo
 *  8. Shoppable moment: hotspot cards (one open at a time; Esc or a tap outside closes)
 *  9. Bestseller cards: colour swatches and quick add
 * 10. Stats ribbon: count-up numbers when the ribbon scrolls into view
 * 11. Grooming menu: cards rise in when the menu scrolls into view
 * 12. Pricing guide: the looping video plays only while visible
 * 13. Lookbook: filter chips and staggered reveal
 * 14. Booking calendar: service, day and time picker (sample availability)
 * 15. Hamper calculator: live price from size, pieces, monograms and finishing touches
 * 16. Shop and product: add to bag, quantity, product gallery, tabs, mobile filters
 */
(function () {
    'use strict';

    /* == Core: helpers, preloader, entrance animations, back to top == */
    var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
    var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    // Entrance animations: elements with data-animate get .is-in when they scroll into view
    // (started once the preloader opens, so the first screen animates in front of the visitor)
    var startAnimations = function () {
        var animated = $$('[data-animate]');
        if (!animated.length) { return; }
        if (reduceMotion || !('IntersectionObserver' in window)) {
            animated.forEach(function (el) { el.classList.add('is-in'); });
        } else {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (en) {
                    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
                });
            }, { rootMargin: '0px 0px -8% 0px' });
            animated.forEach(function (el) { io.observe(el); });
        }
    };
    
    // Preloader: wait for the page to load (at least 1.4 s so the paw walk is seen), then open the curtain
    var preloader = $('.preloader');
    if (preloader) {
        var started = Date.now(), leaving = false;
        var leave = function () {
            if (leaving) { return; }
            leaving = true;
            setTimeout(function () {
                preloader.classList.add('is-leaving');
                startAnimations();
                setTimeout(function () { preloader.remove(); }, 1300);
            }, Math.max(0, 1400 - (Date.now() - started)));
        };
        if (document.readyState === 'complete') { leave(); } else { window.addEventListener('load', leave); }
        setTimeout(leave, 7000);
    } else {
        startAnimations();
    }
    
    // Back to top: visible after scrolling one screen down
    var toTop = $('.back-to-top');
    if (toTop) {
        var onScroll = function () { toTop.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.6); };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        toTop.addEventListener('click', function (e) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    }
    /* == Header: dropdown toggles, overlays (search, account) and the mobile menu == */
    // open a dialog-like panel: remember the trigger, lock scrolling, move focus inside; Esc / [data-close] closes
    var openPanel = null;
    var showPanel = function (panel, trigger) {
        if (openPanel) { hidePanel(openPanel); }
        panel.hidden = false;
        openPanel = panel;
        panel._trigger = trigger;
        if (trigger) { trigger.setAttribute('aria-expanded', 'true'); }
        document.body.classList.add('is-locked');
        var focusable = panel.querySelector('input, button:not([data-close]), a[href]');
        setTimeout(function () { (focusable || panel.querySelector('[data-close]')).focus(); }, 60);
    };
    var hidePanel = function (panel) {
        panel.hidden = true;
        document.body.classList.remove('is-locked');
        if (panel._trigger) { panel._trigger.setAttribute('aria-expanded', 'false'); panel._trigger.focus(); }
        openPanel = null;
    };
    $$('[aria-controls]').forEach(function (trigger) {
        var panel = document.getElementById(trigger.getAttribute('aria-controls'));
        if (!panel || !(panel.classList.contains('overlay') || panel.classList.contains('offcanvas'))) { return; }
        trigger.addEventListener('click', function () {
            if (panel.hidden) { showPanel(panel, trigger); } else { hidePanel(panel); }
        });
        $$('[data-close]', panel).forEach(function (btn) {
            btn.addEventListener('click', function () { hidePanel(panel); });
        });
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && openPanel) { hidePanel(openPanel); }
    });
    
    // submenu toggles: keyboard / touch users open the dropdown with the chevron button
    $$('.nav__toggle').forEach(function (btn) {
        var item = btn.closest('.nav__item');
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            var open = !item.classList.contains('is-open');
            $$('.nav__item.is-open', item.parentNode).forEach(function (o) {
                if (o !== item) { o.classList.remove('is-open'); $('.nav__toggle', o).setAttribute('aria-expanded', 'false'); }
            });
            item.classList.toggle('is-open', open);
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    });
    document.addEventListener('click', function (e) {
        if (e.target.closest('.nav')) { return; }
        $$('.nav:not(.nav--mobile) .nav__item.is-open').forEach(function (o) {
            o.classList.remove('is-open');
            $('.nav__toggle', o).setAttribute('aria-expanded', 'false');
        });
    });
    // mark the parent menu item of the current page
    $$('.nav__sub-link.is-current').forEach(function (a) {
        var parent = a.closest('.nav__item--has-sub');
        if (parent) { parent.classList.add('is-current-parent'); }
    });
    /* == Accordion (FAQ): one answer open at a time per accordion == */
    $$('.accordion').forEach(function (acc) {
        var buttons = $$('.accordion__title', acc);
        buttons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var open = btn.getAttribute('aria-expanded') !== 'true';
                buttons.forEach(function (b) {
                    var on = b === btn && open;
                    b.setAttribute('aria-expanded', on ? 'true' : 'false');
                    b.closest('.accordion__item').classList.toggle('is-open', on);
                    document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
                });
            });
        });
    });
    /* == Lightbox: links with data-lightbox open their image full screen; arrows move within the group == */
    (function () {
        var links = $$('a[data-lightbox]');
        if (!links.length) { return; }
        var box = document.createElement('div');
        box.className = 'lightbox';
        box.hidden = true;
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        box.setAttribute('aria-label', 'Image viewer');
        box.innerHTML = '<button class="lightbox__close" type="button"><span class="visually-hidden">Close</span>&times;</button>' +
            '<button class="lightbox__nav lightbox__nav--prev" type="button"><span class="visually-hidden">Previous image</span>&lsaquo;</button>' +
            '<figure class="lightbox__figure"><img class="lightbox__img" alt=""><figcaption class="lightbox__caption"></figcaption></figure>' +
            '<button class="lightbox__nav lightbox__nav--next" type="button"><span class="visually-hidden">Next image</span>&rsaquo;</button>';
        document.body.appendChild(box);
        var img = $('.lightbox__img', box), cap = $('.lightbox__caption', box);
        var group = [], index = 0, opener = null;
        var show = function (i) {
            index = (i + group.length) % group.length;
            var a = group[index];
            img.src = a.getAttribute('href');
            img.alt = (a.querySelector('img') || {}).alt || '';
            cap.textContent = a.getAttribute('data-title') || '';
        };
        var close = function () {
            box.hidden = true;
            document.body.classList.remove('is-locked');
            if (opener) { opener.focus(); }
        };
        links.forEach(function (a) {
            a.addEventListener('click', function (e) {
                e.preventDefault();
                var name = a.getAttribute('data-lightbox');
                group = links.filter(function (l) { return l.getAttribute('data-lightbox') === name && l.offsetParent !== null; });
                opener = a;
                show(group.indexOf(a));
                box.hidden = false;
                document.body.classList.add('is-locked');
                $('.lightbox__close', box).focus();
            });
        });
        $('.lightbox__close', box).addEventListener('click', close);
        $('.lightbox__nav--prev', box).addEventListener('click', function () { show(index - 1); });
        $('.lightbox__nav--next', box).addEventListener('click', function () { show(index + 1); });
        box.addEventListener('click', function (e) { if (e.target === box) { close(); } });
        document.addEventListener('keydown', function (e) {
            if (box.hidden) { return; }
            if (e.key === 'Escape') { close(); }
            if (e.key === 'ArrowLeft') { show(index - 1); }
            if (e.key === 'ArrowRight') { show(index + 1); }
        });
    })();
    /* == Forms: front-end validation and a confirmation message (connect them to your own backend) == */
    var messages = {
        newsletter: 'Thank you, you are on the list. Check your inbox to confirm.',
        login: 'This is a demo form: connect it to your account system.',
        comment: 'Thank you, your comment is awaiting moderation.',
        contact: 'Thank you, our concierge will reply within the day.'
    };
    $$('form[data-form]:not([data-form="add-to-bag"])').forEach(function (form) {
        var status = $('.form-status', form);
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var invalid = $$('input, textarea, select', form).filter(function (f) { return !f.checkValidity(); });
            invalid.forEach(function (f) { f.setAttribute('aria-invalid', 'true'); });
            $$('[aria-invalid="true"]', form).forEach(function (f) { if (f.checkValidity()) { f.removeAttribute('aria-invalid'); } });
            if (invalid.length) {
                if (status) { status.textContent = 'Please check the highlighted fields.'; status.classList.add('is-error'); }
                invalid[0].focus();
                return;
            }
            if (status) {
                status.textContent = messages[form.getAttribute('data-form')] || 'Thank you!';
                status.classList.remove('is-error');
            }
            form.reset();
        });
    });
    /* == Announcement bar: one message at a time == */
    $$('.announce').forEach(function (root) {
        var items = $$('.announce__item', root);
        if (items.length < 2 || reduceMotion) { return; }
        var interval = parseInt(root.getAttribute('data-interval'), 10) || 3000;
        var index = 0, paused = false;
        var show = function (next) {
            var current = items[index];
            current.classList.remove('is-active');
            current.classList.add('is-leaving');
            current.setAttribute('aria-hidden', 'true');
            setTimeout(function () { current.classList.remove('is-leaving'); }, 600);
            index = next;
            items[index].classList.add('is-active');
            items[index].removeAttribute('aria-hidden');
        };
        setInterval(function () {
            if (!paused && !document.hidden) { show((index + 1) % items.length); }
        }, interval);
        ['mouseenter', 'focusin'].forEach(function (ev) { root.addEventListener(ev, function () { paused = true; }); });
        ['mouseleave', 'focusout'].forEach(function (ev) { root.addEventListener(ev, function () { paused = false; }); });
    });
    /* == Hero: velvet swatches switch the photo == */
    $$('.hero').forEach(function (root) {
        var imgs = $$('.hero__img', root);
        var swatches = $$('.hero__swatch', root);
        var current = $('.hero__picker-current', root);
        swatches.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var index = parseInt(btn.getAttribute('data-index'), 10) || 0;
                imgs.forEach(function (img, i) {
                    var on = i === index;
                    img.classList.toggle('is-active', on);
                    if (on) { img.removeAttribute('aria-hidden'); img.loading = 'eager'; } else { img.setAttribute('aria-hidden', 'true'); }
                });
                swatches.forEach(function (s) {
                    s.classList.toggle('is-active', s === btn);
                    s.setAttribute('aria-checked', s === btn ? 'true' : 'false');
                });
                if (current) { current.textContent = btn.getAttribute('data-name'); }
            });
            // warm up the other photos so the first switch is instant
            btn.addEventListener('pointerenter', function () {
                var img = imgs[parseInt(btn.getAttribute('data-index'), 10) || 0];
                if (img) { img.loading = 'eager'; }
            }, { once: true });
        });
        // arrow keys move between swatches (radio group pattern)
        root.addEventListener('keydown', function (e) {
            if (!e.target.classList.contains('hero__swatch')) { return; }
            if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].indexOf(e.key) === -1) { return; }
            e.preventDefault();
            var i = swatches.indexOf(e.target) + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1);
            var next = swatches[(i + swatches.length) % swatches.length];
            next.focus();
            next.click();
        });
    });
    /* == Shoppable moment: hotspot cards (one open at a time; Esc or a tap outside closes) == */
    $$('.moment').forEach(function (root) {
        var spots = $$('.moment__spot', root);
        var close = function (spot, focusDot) {
            var dot = $('.moment__dot', spot);
            spot.classList.remove('is-open');
            dot.setAttribute('aria-expanded', 'false');
            $('.moment__pop', spot).hidden = true;
            if (focusDot) { dot.focus(); }
        };
        var closeAll = function (except) {
            spots.forEach(function (s) { if (s !== except && s.classList.contains('is-open')) { close(s); } });
        };
        var open = function (spot) {
            closeAll(spot);
            spot.classList.add('is-open');
            $('.moment__dot', spot).setAttribute('aria-expanded', 'true');
            $('.moment__pop', spot).hidden = false;
        };
        spots.forEach(function (spot) {
            $('.moment__dot', spot).addEventListener('click', function (e) {
                e.stopPropagation();
                if (spot.classList.contains('is-open')) { close(spot); } else { open(spot); }
            });
            $('.moment__close', spot).addEventListener('click', function (e) {
                e.stopPropagation();
                close(spot, true);
            });
            $('.moment__pop', spot).addEventListener('click', function (e) { e.stopPropagation(); });
        });
        document.addEventListener('click', function () { closeAll(); });
        root.addEventListener('keydown', function (e) {
            if (e.key !== 'Escape') { return; }
            var openSpot = spots.filter(function (s) { return s.classList.contains('is-open'); })[0];
            if (openSpot) { close(openSpot, true); }
        });
    });
    /* == Bestseller cards: colour swatches and quick add == */
    $$('.favourites').forEach(function (root) {
        root.addEventListener('click', function (e) {
            var btn = e.target.closest('.favourites__swatch');
            if (btn) {
                var card = btn.closest('.favourites__card');
                var index = parseInt(btn.getAttribute('data-index'), 10) || 0;
                $$('.favourites__img', card).forEach(function (img, i) {
                    img.classList.toggle('is-active', i === index);
                    if (i === index) { img.loading = 'eager'; }
                });
                $$('.favourites__swatch', card).forEach(function (s) {
                    s.classList.toggle('is-active', s === btn);
                    s.setAttribute('aria-checked', s === btn ? 'true' : 'false');
                });
                var label = $('.favourites__colour', card);
                if (label) { label.textContent = btn.getAttribute('data-name') || ''; }
                return;
            }
            // quick add: no shop backend in the template, so show the confirmation and bump the bag count
            var add = e.target.closest('.favourites__add');
            if (add) {
                e.preventDefault();
                var text = $('.favourites__add-text', add);
                var orig = text ? text.textContent : '';
                if (text) { text.textContent = root.getAttribute('data-added') || 'Added'; }
                add.classList.add('is-added');
                $$('.bag__count').forEach(function (c) { c.textContent = (parseInt(c.textContent, 10) || 0) + 1; });
                setTimeout(function () {
                    if (text) { text.textContent = orig; }
                    add.classList.remove('is-added');
                }, 2400);
            }
        });
        root.addEventListener('keydown', function (e) {
            var btn = e.target.closest && e.target.closest('.favourites__swatch');
            if (!btn || ['ArrowRight', 'ArrowLeft'].indexOf(e.key) === -1) { return; }
            e.preventDefault();
            var list = $$('.favourites__swatch', btn.parentNode);
            var next = list[(list.indexOf(btn) + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length];
            next.focus();
            next.click();
        });
    });
    /* == Stats ribbon: count-up numbers when the ribbon scrolls into view == */
    (function () {
        var format = function (n, decimals, grouping) {
            var s = n.toFixed(decimals);
            if (grouping) {
                var parts = s.split('.');
                parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                s = parts.join('.');
            }
            return s;
        };
        var value = function (el, v) {
            el.textContent = format(v, parseInt(el.getAttribute('data-decimals'), 10) || 0, el.getAttribute('data-grouping') === '1');
        };
        $$('.stats').forEach(function (root) {
            var nums = $$('.stats__num', root);
            if (!nums.length || reduceMotion || !('IntersectionObserver' in window)) { return; }   // final values are already in the markup
            nums.forEach(function (el) { value(el, parseFloat(el.getAttribute('data-from')) || 0); });
            var run = function () {
                var duration = parseInt(root.getAttribute('data-duration'), 10) || 2000, start = null;
                var frame = function (t) {
                    if (start === null) { start = t; }
                    var p = Math.min(1, (t - start) / duration), eased = 1 - Math.pow(1 - p, 3);
                    nums.forEach(function (el) {
                        var from = parseFloat(el.getAttribute('data-from')) || 0, to = parseFloat(el.getAttribute('data-to')) || 0;
                        value(el, from + (to - from) * eased);
                    });
                    if (p < 1) { requestAnimationFrame(frame); }
                };
                requestAnimationFrame(frame);
            };
            var io = new IntersectionObserver(function (entries) {
                if (entries[0].isIntersecting) { io.disconnect(); run(); }
            }, { threshold: 0.4 });
            io.observe(root);
        });
    })();
    /* == Grooming menu: cards rise in when the menu scrolls into view == */
    $$('.service-menu').forEach(function (root) {
        if (reduceMotion || !('IntersectionObserver' in window)) { return; }   // content is visible without JS
        root.classList.add('is-animated');
        var io = new IntersectionObserver(function (entries) {
            if (!entries[0].isIntersecting) { return; }
            io.disconnect();
            root.classList.add('is-visible');
            setTimeout(function () { root.classList.add('is-settled'); }, 1300);   // hover transitions take over
        }, { threshold: 0.15 });
        io.observe(root);
    });
    /* == Pricing guide: the looping video plays only while visible == */
    $$('video.pricing-guide__video').forEach(function (v) {
        if (reduceMotion) { v.removeAttribute('autoplay'); v.pause(); return; }
        if (!('IntersectionObserver' in window)) { return; }
        new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) {
                var p = v.play();
                if (p && p.catch) { p.catch(function () {}); }
            } else {
                v.pause();
            }
        }, { threshold: 0.2 }).observe(v);
    });
    /* == Lookbook: filter chips and staggered reveal == */
    $$('.lookbook').forEach(function (root) {
        var items = $$('.lookbook__item', root);
        var chips = $$('.lookbook__chip', root);
        chips.forEach(function (chip) {
            chip.addEventListener('click', function () {
                var f = chip.getAttribute('data-filter');
                chips.forEach(function (c) {
                    c.classList.toggle('is-active', c === chip);
                    c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
                });
                items.forEach(function (it) {
                    var show = f === '*' || it.getAttribute('data-cat') === f;
                    if (show && it.classList.contains('is-hidden')) {
                        it.classList.remove('is-hidden');
                        if (!reduceMotion) {
                            it.classList.add('is-entering');
                            requestAnimationFrame(function () { requestAnimationFrame(function () { it.classList.remove('is-entering'); }); });
                        }
                    } else if (!show) {
                        it.classList.add('is-hidden');
                    }
                });
            });
        });
        if (reduceMotion || !('IntersectionObserver' in window)) { return; }   // photos are visible without JS
        root.classList.add('is-animated');
        var io = new IntersectionObserver(function (entries) {
            if (!entries[0].isIntersecting) { return; }
            io.disconnect();
            root.classList.add('is-visible');
            setTimeout(function () { root.classList.add('is-settled'); }, 70 * items.length + 600);
        }, { threshold: 0.12 });
        io.observe(root);
    });
    /* == Booking calendar: service, day and time picker (sample availability) == */
    (function () {
    
            var DAY = 86400000;
    
        // small deterministic hash so sample availability stays the same on every visit
        function hash( str ) {
            var x = 2166136261;
            for ( var i = 0; i < str.length; i++ ) { x ^= str.charCodeAt( i ); x = Math.imul( x, 16777619 ); }
            return ( x >>> 0 ) / 4294967295;
        }
        function iso( d ) {
            return d.getFullYear() + '-' + ( '0' + ( d.getMonth() + 1 ) ).slice( -2 ) + '-' + ( '0' + d.getDate() ).slice( -2 );
        }
        function startOfDay( d ) { return new Date( d.getFullYear(), d.getMonth(), d.getDate() ); }
        $$('.booking').forEach(function (root) {
            
            var lang    = document.documentElement.lang || 'en-US';
            var fmtMon  = new Intl.DateTimeFormat( lang, { month: 'long', year: 'numeric' } );
            var fmtDay  = new Intl.DateTimeFormat( lang, { weekday: 'long', day: 'numeric', month: 'long' } );
            var fmtShort = new Intl.DateTimeFormat( lang, { weekday: 'short', day: 'numeric', month: 'short' } );
            var fmtTime = new Intl.DateTimeFormat( lang, { hour: 'numeric', minute: '2-digit' } );
    
            var closed  = ( root.dataset.closed || '' ).split( ',' ).filter( Boolean ).map( Number );
            var slots   = ( root.dataset.slots || '' ).split( ',' ).filter( Boolean );
            var busy    = root.dataset.busy === '1';
            var today   = startOfDay( new Date() );
            var last    = new Date( today.getTime() + parseInt( root.dataset.horizon || '60', 10 ) * DAY );
    
            var daysEl  = root.querySelector( '.booking__days' );
            var monthEl = root.querySelector( '.booking__month' );
            var prevBtn = root.querySelector( '.booking__prev' );
            var nextBtn = root.querySelector( '.booking__next-btn' );
            var slotsEl = root.querySelector( '.booking__slots' );
            var dayName = root.querySelector( '.booking__day-name' );
            var sumText = root.querySelector( '.booking__summary-text' );
            var btn     = root.querySelector( '.booking__btn' );
            var nextWhen = root.querySelector( '.booking__next-when' );
            var svcs    = Array.prototype.slice.call( root.querySelectorAll( '.booking__svc' ) );
    
            var state = { service: svcs.length ? svcs[ 0 ].dataset.name : '', day: null, time: '' };
            var view  = new Date( today.getFullYear(), today.getMonth(), 1 );
    
            function label( t ) {
                var p = t.split( ':' );
                return fmtTime.format( new Date( 2000, 0, 1, +p[ 0 ], +p[ 1 ] ) );
            }
    
            // free times for a day, or null when the salon is closed / out of range
            function timesFor( d ) {
                if ( d < today || d > last || closed.indexOf( d.getDay() ) !== -1 ) { return null; }
                var key = iso( d ), now = new Date();
                if ( busy && hash( key ) < 0.12 ) { return []; }
                return slots.map( function ( t ) {
                    var p = t.split( ':' );
                    var at = new Date( d.getFullYear(), d.getMonth(), d.getDate(), +p[ 0 ], +p[ 1 ] );
                    var taken = at.getTime() < now.getTime() + 3600000 || ( busy && hash( key + t ) < 0.38 );
                    return { t: t, taken: taken };
                } );
            }
            function freeCount( list ) { return list ? list.filter( function ( s ) { return ! s.taken; } ).length : 0; }
    
            function renderMonth( dir ) {
                monthEl.textContent = fmtMon.format( view );
                prevBtn.disabled = view.getFullYear() === today.getFullYear() && view.getMonth() === today.getMonth();
                nextBtn.disabled = new Date( view.getFullYear(), view.getMonth() + 1, 1 ) > last;
    
                var frag = document.createDocumentFragment();
                var lead = ( view.getDay() + 6 ) % 7;   // weeks start on Monday
                var count = new Date( view.getFullYear(), view.getMonth() + 1, 0 ).getDate();
                for ( var i = 0; i < lead; i++ ) {
                    var blank = document.createElement( 'span' );
                    blank.className = 'booking__day is-blank';
                    frag.appendChild( blank );
                }
                for ( var n = 1; n <= count; n++ ) {
                    var d = new Date( view.getFullYear(), view.getMonth(), n );
                    var list = timesFor( d ), free = freeCount( list );
                    var b = document.createElement( 'button' );
                    b.type = 'button';
                    b.className = 'booking__day';
                    b.textContent = n;
                    b.dataset.iso = iso( d );
                    var why;
                    if ( ! list ) {
                        b.disabled = true; b.classList.add( 'is-off' );
                        why = closed.indexOf( d.getDay() ) !== -1 && d >= today ? root.dataset.closedLabel : '';
                    } else if ( ! free ) {
                        b.disabled = true; b.classList.add( 'is-off', 'is-full' ); why = root.dataset.full;
                    } else {
                        b.classList.add( free <= 2 ? 'is-few' : 'is-open' );
                        why = free <= 2 ? root.dataset.few : root.dataset.open;
                    }
                    if ( d.getTime() === today.getTime() ) { b.classList.add( 'is-today' ); }
                    if ( state.day && d.getTime() === state.day.getTime() ) { b.classList.add( 'is-selected' ); }
                    b.setAttribute( 'aria-label', fmtDay.format( d ) + ( why ? ', ' + why : '' ) );
                    b.setAttribute( 'aria-pressed', state.day && d.getTime() === state.day.getTime() ? 'true' : 'false' );
                    frag.appendChild( b );
                }
                daysEl.classList.remove( 'is-in', 'from-left', 'from-right' );
                daysEl.innerHTML = '';
                daysEl.appendChild( frag );
                if ( ! reduceMotion ) {
                    daysEl.classList.add( dir < 0 ? 'from-left' : 'from-right' );
                    void daysEl.offsetWidth;
                    daysEl.classList.add( 'is-in' );
                }
            }
    
            function renderSlots() {
                slotsEl.innerHTML = '';
                if ( ! state.day ) { return; }
                dayName.textContent = fmtDay.format( state.day );
                timesFor( state.day ).forEach( function ( s, i ) {
                    var b = document.createElement( 'button' );
                    b.type = 'button';
                    b.className = 'booking__slot' + ( s.taken ? ' is-taken' : '' ) + ( state.time === s.t ? ' is-active' : '' );
                    b.textContent = label( s.t );
                    b.dataset.t = s.t;
                    b.disabled = s.taken;
                    b.setAttribute( 'role', 'radio' );
                    b.setAttribute( 'aria-checked', state.time === s.t ? 'true' : 'false' );
                    slotsEl.appendChild( b );
                } );
                slotsEl.classList.remove( 'is-in' );
                void slotsEl.offsetWidth;
                slotsEl.classList.add( 'is-in' );
            }
    
            function renderSummary() {
                var done = state.day && state.time;
                if ( done ) {
                    sumText.innerHTML = '';
                    [ state.service, fmtShort.format( state.day ), label( state.time ) ].filter( Boolean ).forEach( function ( part, i ) {
                        var el = document.createElement( i === 0 ? 'strong' : 'span' );
                        el.textContent = part;
                        sumText.appendChild( el );
                    } );
                } else {
                    sumText.textContent = root.dataset.empty;
                }
                root.classList.toggle( 'is-ready', !! done );
                if ( btn ) {
                    var url = root.dataset.link || '#';
                    if ( done ) {
                        url += ( url.indexOf( '?' ) === -1 ? '?' : '&' ) + 'service=' + encodeURIComponent( state.service ) +
                            '&date=' + iso( state.day ) + '&time=' + encodeURIComponent( state.time );
                    }
                    btn.href = url;
                    btn.classList.toggle( 'is-waiting', ! done );
                    if ( done && ! reduceMotion ) {
                        btn.classList.remove( 'is-pop' ); void btn.offsetWidth; btn.classList.add( 'is-pop' );
                    }
                }
            }
    
            // first open day + time, for the floating "next opening" chip and the initial selection
            function firstOpening() {
                for ( var t = today.getTime(); t <= last.getTime(); t += DAY ) {
                    var d = new Date( t ), list = timesFor( d );
                    if ( list ) {
                        for ( var i = 0; i < list.length; i++ ) { if ( ! list[ i ].taken ) { return { day: d, time: list[ i ].t }; } }
                    }
                }
                return null;
            }
    
            svcs.forEach( function ( b ) {
                b.addEventListener( 'click', function () {
                    svcs.forEach( function ( o ) {
                        var on = o === b;
                        o.classList.toggle( 'is-active', on );
                        o.setAttribute( 'aria-checked', on ? 'true' : 'false' );
                    } );
                    state.service = b.dataset.name;
                    renderSummary();
                } );
            } );
            daysEl.addEventListener( 'click', function ( e ) {
                var b = e.target.closest( '.booking__day' );
                if ( ! b || b.disabled || ! b.dataset.iso ) { return; }
                var p = b.dataset.iso.split( '-' );
                state.day = new Date( +p[ 0 ], +p[ 1 ] - 1, +p[ 2 ] );
                state.time = '';
                daysEl.querySelectorAll( '.is-selected' ).forEach( function ( o ) { o.classList.remove( 'is-selected' ); o.setAttribute( 'aria-pressed', 'false' ); } );
                b.classList.add( 'is-selected' );
                b.setAttribute( 'aria-pressed', 'true' );
                renderSlots();
                renderSummary();
            } );
            slotsEl.addEventListener( 'click', function ( e ) {
                var b = e.target.closest( '.booking__slot' );
                if ( ! b || b.disabled ) { return; }
                state.time = b.dataset.t;
                slotsEl.querySelectorAll( '.booking__slot' ).forEach( function ( o ) {
                    var on = o === b;
                    o.classList.toggle( 'is-active', on );
                    o.setAttribute( 'aria-checked', on ? 'true' : 'false' );
                } );
                renderSummary();
            } );
            if ( btn ) {
                btn.addEventListener( 'click', function ( e ) {
                    if ( btn.classList.contains( 'is-waiting' ) ) {
                        e.preventDefault();
                        slotsEl.classList.remove( 'is-nudge' ); void slotsEl.offsetWidth; slotsEl.classList.add( 'is-nudge' );
                    }
                } );
            }
            prevBtn.addEventListener( 'click', function () { view = new Date( view.getFullYear(), view.getMonth() - 1, 1 ); renderMonth( -1 ); } );
            nextBtn.addEventListener( 'click', function () { view = new Date( view.getFullYear(), view.getMonth() + 1, 1 ); renderMonth( 1 ); } );
    
            var first = firstOpening();
            if ( first ) {
                state.day = first.day;
                view = new Date( first.day.getFullYear(), first.day.getMonth(), 1 );
                if ( nextWhen ) { nextWhen.textContent = fmtShort.format( first.day ) + ' · ' + label( first.time ); }
            }
            renderMonth( 1 );
            renderSlots();
            renderSummary();
    
            // entrance on scroll
            if ( reduceMotion || ! ( 'IntersectionObserver' in window ) ) { root.classList.add( 'is-visible' ); return; }
            root.classList.add( 'is-animated' );
            var io = new IntersectionObserver( function ( entries ) {
                entries.forEach( function ( en ) {
                    if ( ! en.isIntersecting ) { return; }
                    io.disconnect();
                    root.classList.add( 'is-visible' );
                    renderMonth( 1 );
                } );
            }, { threshold: 0, rootMargin: '0px 0px -12% 0px' } );
            io.observe( root );
        });
    })();
    /* == Hamper calculator: live price from size, pieces, monograms and finishing touches == */
    $$('.calculator__inner').forEach(function (wrap) {
        var config = {};
        try { config = JSON.parse(wrap.getAttribute('data-config') || '{}'); } catch (err) {}
        var currency = config.currency || '$';
        var pieceCost = config.bed_cost || 15;          // price per monogrammed piece
        var state = { base: 0, rate: 0, size: 5, monograms: 0, addons: 0 };
        var totalEl = $('.calc-result__price', wrap);
        var fmt = function (n) { return currency + Math.round(n).toLocaleString('en-US'); };
        var recalc = function () {
            if (totalEl) { totalEl.textContent = fmt(state.base + state.size * state.rate + state.monograms * pieceCost + state.addons); }
        };
        var press = function (btn, on) {
            btn.classList.toggle('is-selected', on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        };
    
        // hamper size: one option at a time
        var sizes = $$('.calc-seg__item', wrap);
        var pick = function (opt) {
            sizes.forEach(function (o) { press(o, o === opt); });
            state.base = parseFloat(opt.getAttribute('data-base')) || 0;
            state.rate = parseFloat(opt.getAttribute('data-rate')) || 0;
            recalc();
        };
        sizes.forEach(function (opt) { opt.addEventListener('click', function () { pick(opt); }); });
        var first = $('.calc-seg__item.is-selected', wrap) || sizes[0];
        if (first) { pick(first); }
    
        // pieces slider
        var size = $('.calc-size-range', wrap), sizeOut = $('.calc-size-out', wrap);
        if (size) {
            state.size = parseFloat(size.value) || 0;
            size.addEventListener('input', function () {
                state.size = parseFloat(size.value) || 0;
                if (sizeOut) { sizeOut.textContent = size.value + ' ' + (size.getAttribute('data-unit') || ''); }
                recalc();
            });
        }
        // monogrammed pieces slider
        var mono = $('.calc-beds-range', wrap), monoOut = $('.calc-beds-out', wrap);
        var noneLabel = (mono && mono.getAttribute('data-studio-label')) || 'None';
        if (mono) {
            state.monograms = parseFloat(mono.value) || 0;
            mono.addEventListener('input', function () {
                state.monograms = parseFloat(mono.value) || 0;
                if (monoOut) { monoOut.textContent = mono.value === '0' ? noneLabel : mono.value; }
                recalc();
            });
        }
        // finishing touches: toggles
        var addons = $$('.calc-addon', wrap);
        addons.forEach(function (a) {
            a.addEventListener('click', function () {
                press(a, a.getAttribute('aria-pressed') !== 'true');
                state.addons = addons.reduce(function (sum, x) {
                    return sum + (x.getAttribute('aria-pressed') === 'true' ? parseFloat(x.getAttribute('data-cost')) || 0 : 0);
                }, 0);
                recalc();
            });
        });
        recalc();
    });
    /* == Shop and product: add to bag, quantity, product gallery, tabs, mobile filters == */
    function bumpBag(n) {
        $$('.bag__count').forEach(function (c) { c.textContent = (parseInt(c.textContent, 10) || 0) + n; });
    }
    
    // "Add to cart" buttons on product cards (demo: counts the item in the header bag)
    $$('[data-add-to-bag]').forEach(function (btn) {
        var label = btn.textContent;
        btn.addEventListener('click', function () {
            bumpBag(1);
            btn.classList.add('is-added');
            btn.textContent = 'Added';
            setTimeout(function () { btn.classList.remove('is-added'); btn.textContent = label; }, 1800);
        });
    });
    
    // quantity stepper
    $$('.qty').forEach(function (box) {
        var input = $('.qty__input', box);
        if (!input) { return; }
        $$('.qty__btn', box).forEach(function (b) {
            b.addEventListener('click', function () {
                var min = parseInt(input.min, 10) || 1, max = parseInt(input.max, 10) || 99;
                var v = (parseInt(input.value, 10) || min) + (b.classList.contains('qty__btn--plus') ? 1 : -1);
                input.value = Math.min(max, Math.max(min, v));
            });
        });
    });
    
    // product form: add the chosen quantity to the bag
    $$('form[data-form="add-to-bag"]').forEach(function (form) {
        var status = $('.form-status', form);
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var q = $('.qty__input', form), n = q ? Math.max(1, parseInt(q.value, 10) || 1) : 1;
            bumpBag(n);
            if (status) { status.textContent = n + (n === 1 ? ' item' : ' items') + ' added to your bag.'; }
        });
    });
    
    // product gallery: thumbnails swap the main image (and its lightbox link)
    $$('.product__gallery').forEach(function (gal) {
        var link = $('.product__gallery-main', gal), img = link ? $('img', link) : null;
        $$('.product__thumb', gal).forEach(function (t) {
            t.addEventListener('click', function () {
                if (!img) { return; }
                img.src = t.getAttribute('data-image');
                img.alt = ($('img', t) && t.getAttribute('aria-label').replace(/^Show image \d+: /, '')) || img.alt;
                link.href = t.getAttribute('data-image');
                $$('.product__thumb', gal).forEach(function (o) {
                    o.classList.toggle('is-selected', o === t);
                    o.setAttribute('aria-pressed', o === t ? 'true' : 'false');
                });
            });
        });
    });
    
    // tabs (arrow keys move between tabs)
    $$('[role="tablist"]').forEach(function (list) {
        var tabs = $$('[role="tab"]', list);
        function select(tab, focus) {
            tabs.forEach(function (t) {
                var on = t === tab;
                t.setAttribute('aria-selected', on ? 'true' : 'false');
                t.classList.toggle('is-active', on);
                if (on) { t.removeAttribute('tabindex'); } else { t.setAttribute('tabindex', '-1'); }
                var panel = document.getElementById(t.getAttribute('aria-controls'));
                if (panel) { panel.hidden = !on; }
            });
            if (focus) { tab.focus(); }
        }
        tabs.forEach(function (t, i) {
            t.addEventListener('click', function () { select(t); });
            t.addEventListener('keydown', function (e) {
                var k = e.key, j = k === 'ArrowRight' ? i + 1 : k === 'ArrowLeft' ? i - 1 : k === 'Home' ? 0 : k === 'End' ? tabs.length - 1 : null;
                if (j === null) { return; }
                e.preventDefault();
                select(tabs[(j + tabs.length) % tabs.length], true);
            });
        });
    });
    
    // shop filters: off-canvas sidebar on small screens
    var filters = document.getElementById('shop-filters');
    if (filters) {
        $$('[aria-controls="shop-filters"]').forEach(function (b) {
            b.addEventListener('click', function () {
                var open = !filters.classList.contains('is-open');
                filters.classList.toggle('is-open', open);
                $$('.shop__filters-btn').forEach(function (f) { f.setAttribute('aria-expanded', open ? 'true' : 'false'); });
                document.body.classList.toggle('has-panel-open', open);
            });
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && filters.classList.contains('is-open')) {
                filters.classList.remove('is-open');
                document.body.classList.remove('has-panel-open');
                $$('.shop__filters-btn').forEach(function (f) { f.setAttribute('aria-expanded', 'false'); f.focus(); });
            }
        });
    }
})();
