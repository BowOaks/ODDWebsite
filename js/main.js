(function () {
    'use strict';

    function hidePreloader() {
        var loader = document.querySelector('.doc-loader');
        if (!loader || loader.dataset.hidden === 'true') {
            return;
        }
        loader.dataset.hidden = 'true';
        loader.style.transition = 'opacity 0.4s ease';
        loader.style.opacity = '0';
        setTimeout(function () {
            loader.style.display = 'none';
        }, 420);
    }

    function initMenu() {
        var toggle = document.getElementById('toggle');
        var menuHolder = document.querySelector('.menu-holder');
        if (toggle && menuHolder) {
            toggle.addEventListener('click', function () {
                toggle.classList.toggle('on');
                menuHolder.classList.toggle('show');
            });
        }

        var links = document.querySelectorAll('a[href^="#"]');
        links.forEach(function (link) {
            link.addEventListener('click', function (e) {
                var href = link.getAttribute('href');
                if (!href || href === '#') {
                    return;
                }
                var target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    var header = document.querySelector('.header-holder');
                    var offset = header ? header.offsetHeight + 20 : 0;
                    var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
                    window.scrollTo({ top: top, behavior: 'smooth' });
                    if (toggle && menuHolder) {
                        toggle.classList.remove('on');
                        menuHolder.classList.remove('show');
                    }
                } else if (!document.body.classList.contains('page-template-onepage')) {
                    e.preventDefault();
                    window.location.href = 'index.html' + href;
                }
            });
        });
    }

    function initCarousel(selector, opts) {
        var el = document.querySelector(selector);
        if (!el) {
            return;
        }

        var rawSlides = Array.prototype.slice.call(el.children).filter(function (node) {
            return !node.classList.contains('owl-stage-outer') &&
                !node.classList.contains('owl-nav') &&
                !node.classList.contains('owl-dots');
        });

        if (rawSlides.length === 0) {
            return;
        }

        var stageOuter = document.createElement('div');
        stageOuter.className = 'owl-stage-outer';
        var stage = document.createElement('div');
        stage.className = 'owl-stage';

        rawSlides.forEach(function (slide) {
            if (slide.classList.contains('owl-item')) {
                stage.appendChild(slide);
            } else {
                var item = document.createElement('div');
                item.className = 'owl-item';
                item.appendChild(slide);
                stage.appendChild(item);
            }
        });

        stageOuter.appendChild(stage);
        el.innerHTML = '';
        el.appendChild(stageOuter);
        el.classList.add('owl-loaded');

        var total = rawSlides.length;
        var current = 0;

        var dotsContainer = document.createElement('div');
        dotsContainer.className = 'owl-dots';
        var dotButtons = [];

        function goTo(index) {
            current = ((index % total) + total) % total;
            stage.style.transform = 'translate3d(-' + (current * 100) + '%, 0, 0)';
            dotButtons.forEach(function (dot, idx) {
                if (idx === current) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });
        }

        for (var i = 0; i < total; i++) {
            (function (idx) {
                var dot = document.createElement('button');
                dot.type = 'button';
                dot.className = 'owl-dot' + (idx === 0 ? ' active' : '');
                dot.setAttribute('aria-label', 'Slide ' + (idx + 1));
                var span = document.createElement('span');
                dot.appendChild(span);
                dot.addEventListener('click', function () {
                    goTo(idx);
                });
                dotsContainer.appendChild(dot);
                dotButtons.push(dot);
            })(i);
        }

        el.appendChild(dotsContainer);

        var speed = parseInt(opts.speed, 10) || 4000;
        var auto = String(opts.auto) === 'true';
        var hoverPause = String(opts.hover) === 'true';
        var timer = null;

        function startAuto() {
            if (!auto || total <= 1) {
                return;
            }
            stopAuto();
            timer = setInterval(function () {
                goTo(current + 1);
            }, Math.max(speed, 2500));
        }

        function stopAuto() {
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
        }

        if (hoverPause) {
            el.addEventListener('mouseenter', stopAuto);
            el.addEventListener('mouseleave', startAuto);
        }

        goTo(0);
        startAuto();
    }

    function initLatestPostImages() {
        var holders = document.querySelectorAll('.latest-posts-background-featured-image-holder[data-background-image]');
        holders.forEach(function (el) {
            var src = el.getAttribute('data-background-image');
            if (src) {
                el.style.backgroundImage = 'url("' + src + '")';
            }
        });
    }

    function initPortfolioGrid() {
        var grid = document.getElementById('portfolio-grid');
        if (!grid) {
            return;
        }
        var clearEl = document.createElement('div');
        clearEl.className = 'clear';
        grid.appendChild(clearEl);

        // Hide broken/missing video overlays gracefully and keep overlays scoped to each item
        var items = grid.querySelectorAll('.grid-item');
        items.forEach(function (item) {
            item.style.position = 'relative';
        });
        var videos = grid.querySelectorAll('video');
        videos.forEach(function (video) {
            video.style.display = 'none';
        });
    }

    function initContactForm() {
        var form = document.querySelector('.contact-form');
        if (!form) {
            return;
        }
        var submitBtn = form.querySelector('input[type="submit"]');
        if (!submitBtn) {
            return;
        }

        var statusEl = document.createElement('p');
        statusEl.className = 'contact-form-status';
        statusEl.style.fontSize = '15px';
        statusEl.style.lineHeight = '22px';
        statusEl.style.marginTop = '10px';
        form.appendChild(statusEl);

        submitBtn.addEventListener('click', function (e) {
            e.preventDefault();
            var nameInput = document.getElementById('name');
            var emailInput = document.getElementById('contact-email');
            var subjectInput = document.getElementById('subject');
            var messageInput = document.getElementById('message');

            var payload = {
                name: nameInput ? nameInput.value : '',
                email: emailInput ? emailInput.value : '',
                subject: subjectInput ? subjectInput.value : '',
                message: messageInput ? messageInput.value : ''
            };

            submitBtn.disabled = true;
            var originalLabel = submitBtn.value;
            submitBtn.value = 'SENDING...';
            statusEl.textContent = '';

            fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })
                .then(function (res) {
                    return res.json().then(function (data) {
                        return { ok: res.ok, data: data };
                    });
                })
                .then(function (result) {
                    if (result.ok && result.data.ok) {
                        statusEl.style.color = '#47ea4e';
                        statusEl.textContent = result.data.message || 'Message sent!';
                        if (nameInput) nameInput.value = '';
                        if (emailInput) emailInput.value = '';
                        if (subjectInput) subjectInput.value = '';
                        if (messageInput) messageInput.value = '';
                    } else {
                        statusEl.style.color = '#d93025';
                        statusEl.textContent = (result.data && result.data.error) || 'Could not send message.';
                    }
                })
                .catch(function () {
                    statusEl.style.color = '#d93025';
                    statusEl.textContent = 'Network error. Please try again.';
                })
                .finally(function () {
                    submitBtn.disabled = false;
                    submitBtn.value = originalLabel;
                });
        });
    }

    function boot() {
        initMenu();
        initLatestPostImages();
        initPortfolioGrid();
        initCarousel('#textSlider', {
            speed: window.textSlider_speed,
            auto: window.textSlider_auto,
            hover: window.textSlider_hover
        });
        initCarousel('#slider', {
            speed: window.slider2_speed || window.slider_speed,
            auto: window.slider2_auto || window.slider_auto,
            hover: window.slider2_hover || window.slider_hover
        });
        initContactForm();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }

    window.addEventListener('load', hidePreloader);
    setTimeout(hidePreloader, 800);
})();
