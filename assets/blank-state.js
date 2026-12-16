(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    /* 00. KAZ intro preloader: plays A-slash strike in center, then flies logo into header */
    var preloader = document.getElementById('kaz-preloader');
    if (preloader) {
      var prefersReducedPre = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedPre) {
        document.body.classList.remove('kaz-preload-pending');
        document.body.classList.add('kaz-preload-done');
        preloader.remove();
      } else {
        var preLogo = preloader.querySelector('.kaz-preloader-logo');
        var headerLogo = document.querySelector('.site-header .wordmark svg');
        var minStrikeDone = false;
        var pageLoaded = document.readyState === 'complete';
        var dismissed = false;

        var launchToHeader = function () {
          if (dismissed || !minStrikeDone || !pageLoaded) return;
          dismissed = true;
          document.body.classList.add('kaz-preload-done');
          document.body.classList.add('kaz-preload-flying');
          // 1. Clear forwards-fill animations and fade out top label & HUD cleanly (0.18s)
          var preTop = preloader.querySelector('.kaz-preloader-top');
          var preHud = preloader.querySelector('.kaz-preloader-hud');
          [preTop, preHud].forEach(function (el) {
            if (!el) return;
            el.style.animation = 'none';
            void el.offsetWidth;
            el.style.opacity = '0';
            el.style.transform = 'translateY(-8px)';
          });
          preloader.classList.add('is-flying');
          if (preLogo && headerLogo) {
            var pr = preLogo.getBoundingClientRect();
            var hr = headerLogo.getBoundingClientRect();
            if (pr.width > 0 && hr.width > 0) {
              var dx = (hr.left + hr.width / 2) - (pr.left + pr.width / 2);
              var dy = (hr.top + hr.height / 2) - (pr.top + pr.height / 2);
              var scale = hr.width / pr.width;
              window.requestAnimationFrame(function () {
                preLogo.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) scale(' + scale.toFixed(4) + ')';
              });
            }
          }
          // 2. Once top label & HUD are gone (220ms), lock hidden, fade out backdrop & reveal header/site cleanly
          window.setTimeout(function () {
            if (preTop) preTop.style.visibility = 'hidden';
            if (preHud) preHud.style.visibility = 'hidden';
            preloader.classList.add('is-bg-fading');
            document.body.classList.remove('kaz-preload-pending');
          }, 220);
          // 3. Hand off seamlessly to exact header logo on arrival
          window.setTimeout(function () {
            document.body.classList.remove('kaz-preload-flying');
            document.body.classList.add('kaz-preload-landed');
            if (preloader && preloader.parentNode) preloader.parentNode.removeChild(preloader);
          }, 860);
        };

        window.setTimeout(function () {
          minStrikeDone = true;
          launchToHeader();
        }, 1620);

        if (!pageLoaded) {
          window.addEventListener('load', function () {
            pageLoaded = true;
            launchToHeader();
          }, { once: true });
          window.setTimeout(function () {
            pageLoaded = true;
            launchToHeader();
          }, 2600);
        }
      }
    }

    /* 0a. Dark / Light theme toggle (persisted + meta theme-color sync) */
    var rootEl = document.documentElement;
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    var themeToggles = Array.prototype.slice.call(document.querySelectorAll('[data-theme-toggle]'));
    var syncThemeUI = function (mode) {
      rootEl.setAttribute('data-theme', mode);
      if (metaTheme) metaTheme.setAttribute('content', mode === 'light' ? '#f5f5f7' : '#0e0e10');
      themeToggles.forEach(function (btn) {
        btn.setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
        btn.setAttribute('aria-label', mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
        var lbl = btn.querySelector('[data-theme-label]');
        if (lbl) lbl.textContent = mode === 'light' ? 'Dark mode' : 'Light mode';
      });
    };
    var savedTheme = null;
    try { savedTheme = localStorage.getItem('kaz-theme'); } catch (e) {}
    syncThemeUI(savedTheme === 'dark' ? 'dark' : 'light');
    themeToggles.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = rootEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        try { localStorage.setItem('kaz-theme', next); } catch (e) {}
        syncThemeUI(next);
      });
    });

    /* 0. Lenis smooth scroll + subtle hero parallax */
    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced && typeof window.Lenis === 'function') {
      var lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, syncTouch: false });
      var raf = function (time) {
        lenis.raf(time);
        window.requestAnimationFrame(raf);
      };
      window.requestAnimationFrame(raf);
    }

    /* 1. Sticky header scroll shadow & back-to-top (rAF-throttled) */
    var header = document.querySelector('.site-header');
    var bttBtn = document.querySelector('[data-back-to-top]');
    var footerEl = document.querySelector('.site-footer');
    var pdpForm = document.querySelector('[data-pdp-form]');
    var heroParallaxImg = document.querySelector('.hero-slider .hero-slide.is-active .hero-slide-img');
    if (header || bttBtn || heroParallaxImg) {
      var scrollTicking = false;
      var runScroll = function () {
        scrollTicking = false;
        var y = window.scrollY;
        if (header) header.classList.toggle('is-scrolled', y > 12);
        if (bttBtn) {
          var nearBottom = footerEl && footerEl.getBoundingClientRect().top < window.innerHeight - 40;
          var formRect = pdpForm ? pdpForm.getBoundingClientRect() : null;
          var overAddBtn = formRect && formRect.bottom > window.innerHeight - 90 && formRect.top < window.innerHeight;
          bttBtn.hidden = y < 500 || nearBottom || overAddBtn;
        }
        if (!prefersReduced && y < 700) {
          var activeImg = document.querySelector('.hero-slider .hero-slide.is-active .hero-slide-img');
          if (activeImg) activeImg.style.transform = 'translate3d(0,' + Math.round(y * 0.1) + 'px,0)';
        }
      };
      var onScroll = function () {
        if (!scrollTicking) {
          scrollTicking = true;
          window.requestAnimationFrame(runScroll);
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      runScroll();
    }
    if (bttBtn) {
      bttBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
    }

    /* 2. Rotating announcement bar (respects reduced motion, pauses on tap/hover) */
    var ann = document.querySelector('[data-announcement-rotator]');
    if (ann && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      var msgs = Array.prototype.slice.call(ann.querySelectorAll('.announcement-msg'));
      if (msgs.length > 1) {
        var annIdx = 0;
        var annPaused = false;
        var annTimer = window.setInterval(function () {
          if (annPaused) return;
          msgs[annIdx].hidden = true;
          msgs[annIdx].classList.remove('is-active');
          annIdx = (annIdx + 1) % msgs.length;
          msgs[annIdx].hidden = false;
          msgs[annIdx].classList.add('is-active');
        }, 4000);
        ann.addEventListener('mouseenter', function () { annPaused = true; });
        ann.addEventListener('mouseleave', function () { annPaused = false; });
        ann.addEventListener('click', function () { annPaused = !annPaused; });
        void annTimer;
      }
    }

    /* 3. Native <dialog> openers, closers, and closedby="any" fallback */
    var openDialogById = function (id) {
      var dlg = document.getElementById(id);
      if (dlg && typeof dlg.showModal === 'function') {
        document.querySelectorAll('dialog[open]').forEach(function (other) {
          if (other !== dlg) other.close();
        });
        dlg.showModal();
      }
    };
    document.addEventListener('click', function (e) {
      var openBtn = e.target.closest('[data-dialog-open]');
      if (openBtn) {
        openDialogById(openBtn.getAttribute('data-dialog-open'));
        return;
      }
      var closeBtn = e.target.closest('[data-dialog-close]');
      if (closeBtn) {
        var dlg = closeBtn.closest('dialog');
        if (dlg) dlg.close();
        return;
      }
      var catToggle = e.target.closest('[data-drawer-cat-toggle]');
      if (catToggle) {
        var targetId = catToggle.getAttribute('aria-controls');
        var panel = targetId ? document.getElementById(targetId) : null;
        if (panel) {
          var isOpen = catToggle.getAttribute('aria-expanded') === 'true';
          catToggle.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
          catToggle.textContent = isOpen ? '+' : '−';
          panel.hidden = isOpen;
        }
      }
    });
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      var outside = function (e, dlg) {
        var r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      document.querySelectorAll('dialog[closedby="any"]').forEach(function (dlg) {
        var pressedOutside = false;
        dlg.addEventListener('pointerdown', function (e) { pressedOutside = outside(e, dlg); });
        dlg.addEventListener('pointerup', function (e) { if (pressedOutside && outside(e, dlg)) dlg.close(); });
      });
    }

    /* 4. Hero campaign slider with swipe, arrows, and SVG progress rings */
    var slider = document.querySelector('[data-hero-slider]');
    if (slider) {
      var slides = Array.prototype.slice.call(slider.querySelectorAll('.hero-slide'));
      var dots = Array.prototype.slice.call(slider.querySelectorAll('[data-slide-to]'));
      var prevBtn = slider.querySelector('[data-slide-prev]');
      var nextBtn = slider.querySelector('[data-slide-next]');
      var active = 0;
      var timer = null;
      var delay = parseInt(slider.getAttribute('data-autoplay'), 10) || 0;
      if (delay > 0) slider.style.setProperty('--hero-delay', delay + 'ms');

      var show = function (index) {
        if (!slides.length) return;
        active = (index + slides.length) % slides.length;
        slides.forEach(function (slide, i) {
          var on = i === active;
          slide.classList.toggle('is-active', on);
          slide.setAttribute('aria-hidden', String(!on));
        });
        dots.forEach(function (dot, i) {
          dot.setAttribute('aria-current', 'false');
          if (i === active) {
            void dot.offsetWidth;
            dot.setAttribute('aria-current', 'true');
          }
        });
      };
      var start = function () {
        if (delay <= 0 || slides.length <= 1) return;
        window.clearInterval(timer);
        timer = window.setInterval(function () { show(active + 1); }, delay);
      };
      var restart = function () { window.clearInterval(timer); start(); };

      dots.forEach(function (dot) {
        dot.addEventListener('click', function () {
          show(parseInt(dot.getAttribute('data-slide-to'), 10) || 0);
          restart();
        });
      });
      if (prevBtn) prevBtn.addEventListener('click', function () { show(active - 1); restart(); });
      if (nextBtn) nextBtn.addEventListener('click', function () { show(active + 1); restart(); });

      var touchStartX = 0;
      slider.addEventListener('touchstart', function (e) { touchStartX = e.touches[0].clientX; }, { passive: true });
      slider.addEventListener('touchend', function (e) {
        if (!touchStartX) return;
        var delta = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(delta) > 40) { show(active + (delta < 0 ? 1 : -1)); restart(); }
        touchStartX = 0;
      }, { passive: true });

      if (delay > 0 && slides.length > 1) {
        slider.addEventListener('mouseenter', function () {
          slider.classList.add('is-paused');
          window.clearInterval(timer);
        });
        slider.addEventListener('mouseleave', function () {
          slider.classList.remove('is-paused');
          start();
        });
      }
      start();
    }

    /* 5. Smooth scroll-reveal & text entrance (reduced-motion safe) */
    var reveals = document.querySelectorAll('.reveal');
    if (reveals.length && !prefersReduced && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -24px 0px' });
      reveals.forEach(function (el) { el.classList.add('reveal-io'); io.observe(el); });
    }

    /* 6. Toast, bag badge & COD rate-limited AJAX add (max 5 per item) */
    var MAX_ITEM_QTY = 5;
    var toastEl = document.querySelector('[data-toast]');
    var toastTimer = null;
    var showToast = function (msg, linkText, linkHref) {
      if (!toastEl) return;
      toastEl.innerHTML = '';
      var span = document.createElement('span');
      span.textContent = msg;
      toastEl.appendChild(span);
      if (linkText && linkHref) {
        var a = document.createElement('a');
        a.href = linkHref;
        a.textContent = linkText;
        toastEl.appendChild(a);
      }
      toastEl.hidden = false;
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(function () { toastEl.hidden = true; }, 3800);
    };
    var updateBagCount = function (count) {
      document.querySelectorAll('[data-bag-count]').forEach(function (el) {
        el.textContent = String(count);
        el.classList.toggle('has-items', count > 0);
        el.classList.remove('is-bumping');
        void el.offsetWidth;
        el.classList.add('is-bumping');
      });
    };
    var ajaxAddToCart = function (variantId, qty, onDone) {
      var vid = Number(variantId);
      var addQty = Math.min(MAX_ITEM_QTY, Math.max(1, qty || 1));
      fetch('/cart.js', { headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json(); })
        .then(function (cart) {
          var existing = (cart.items || []).find(function (it) { return it.variant_id === vid; });
          var curQty = existing ? existing.quantity : 0;
          if (curQty + addQty > MAX_ITEM_QTY) {
            showToast('Max ' + MAX_ITEM_QTY + ' per item online.', 'Bulk order ↗', '/pages/contact');
            throw new Error('__RATE_LIMIT__');
          }
          return fetch('/cart/add.js', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ id: vid, quantity: addQty })
          });
        })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error((res.data && res.data.description) || 'Could not add to bag');
          return fetch('/cart.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); });
        })
        .then(function (cart) {
          updateBagCount(cart.item_count);
          showToast('Added to bag (' + cart.item_count + ')', 'View bag ↗', '/cart');
          if (onDone) onDone(null);
        })
        .catch(function (err) {
          if (err && err.message !== '__RATE_LIMIT__') showToast(err.message || 'Unable to add item');
          if (onDone) onDone(err);
        });
    };

    /* 7. Card Quick-Add & Multi-Variant Size Sheet */
    var qaDialog = document.getElementById('QuickAddDialog');
    var qaTitle = qaDialog && qaDialog.querySelector('[data-qa-title]');
    var qaPills = qaDialog && qaDialog.querySelector('[data-qa-pills]');
    var qaStatus = qaDialog && qaDialog.querySelector('[data-qa-status]');

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-quick-add]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      if (btn.disabled) return;

      var singleId = btn.getAttribute('data-single-variant');
      if (singleId) {
        btn.disabled = true;
        btn.classList.add('is-loading');
        ajaxAddToCart(singleId, 1, function (err) {
          btn.disabled = false;
          btn.classList.remove('is-loading');
          if (!err) {
            btn.classList.add('is-added');
            window.setTimeout(function () { btn.classList.remove('is-added'); }, 1200);
          }
        });
        return;
      }

      var card = btn.closest('[data-product-card]');
      var jsonEl = card && card.querySelector('[data-card-variants]');
      if (!qaDialog || !jsonEl || !qaPills) return;
      var variants = [];
      try { variants = JSON.parse(jsonEl.textContent); } catch (_) { return; }
      if (qaTitle) qaTitle.textContent = btn.getAttribute('data-product-title') || 'SELECT SIZE';
      if (qaStatus) qaStatus.textContent = '';
      qaPills.innerHTML = '';

      variants.forEach(function (v) {
        var pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'variant-pill';
        pill.textContent = v.title;
        pill.disabled = !v.available;
        pill.addEventListener('click', function () {
          pill.disabled = true;
          if (qaStatus) qaStatus.textContent = 'Adding…';
          ajaxAddToCart(v.id, 1, function (err) {
            if (err) {
              pill.disabled = !v.available;
              if (qaStatus) qaStatus.textContent = err.message;
            } else {
              qaDialog.close();
            }
          });
        });
        qaPills.appendChild(pill);
      });
      qaDialog.showModal();
    });

    /* 8. PDP gallery counter, dots & clickable thumbnails */
    var pdpGallery = document.querySelector('[data-pdp-gallery]');
    var pdpCounter = document.querySelector('[data-pdp-counter]');
    var pdpDots = Array.prototype.slice.call(document.querySelectorAll('[data-pdp-dots] .pdp-dot'));
    var pdpThumbs = Array.prototype.slice.call(document.querySelectorAll('[data-thumb-index]'));
    if (pdpGallery) {
      var slidesPdp = Array.prototype.slice.call(pdpGallery.querySelectorAll('[data-gallery-slide]'));
      var syncGalleryHud = function (idx) {
        if (pdpCounter && slidesPdp.length) pdpCounter.textContent = (idx + 1) + ' / ' + slidesPdp.length;
        pdpDots.forEach(function (d, i) { d.classList.toggle('is-active', i === idx); });
        pdpThumbs.forEach(function (t, i) { t.classList.toggle('is-active', i === idx); });
      };
      pdpGallery.addEventListener('scroll', function () {
        if (!slidesPdp.length) return;
        var w = pdpGallery.clientWidth || 1;
        var idx = Math.round(pdpGallery.scrollLeft / (w * 0.84));
        idx = Math.max(0, Math.min(slidesPdp.length - 1, idx));
        syncGalleryHud(idx);
      }, { passive: true });
      pdpThumbs.forEach(function (thumb) {
        thumb.addEventListener('click', function () {
          var idx = parseInt(thumb.getAttribute('data-thumb-index'), 10) || 0;
          var target = slidesPdp[idx];
          if (target) {
            if (window.matchMedia('(max-width: 760px)').matches) {
              pdpGallery.scrollTo({ left: target.offsetLeft, behavior: 'smooth' });
            } else {
              target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
            syncGalleryHud(idx);
          }
        });
      });
    }

    /* 8b. PDP scrollable horizontal info tabs */
    document.querySelectorAll('[data-pdp-tabs]').forEach(function (tabRoot) {
      var tabs = Array.prototype.slice.call(tabRoot.querySelectorAll('[role="tab"]'));
      var panels = Array.prototype.slice.call(tabRoot.querySelectorAll('[role="tabpanel"]'));
      tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          var targetId = tab.getAttribute('data-tab-target');
          tabs.forEach(function (t) {
            var active = t === tab;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-selected', String(active));
          });
          panels.forEach(function (p) {
            var show = p.id === targetId;
            p.hidden = !show;
            p.classList.toggle('is-active', show);
          });
          tab.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        });
      });
    });

    /* 9. PDP quantity stepper with max 5 rate limit */
    var pdpQty = document.querySelector('[data-pdp-qty]');
    var bulkNotice = document.querySelector('[data-bulk-notice]');
    if (pdpQty) {
      var qtyInput = pdpQty.querySelector('input[type="number"]');
      var clampPdpQty = function (next) {
        var clamped = Math.min(MAX_ITEM_QTY, Math.max(1, next));
        if (qtyInput) qtyInput.value = clamped;
        if (bulkNotice) bulkNotice.hidden = next <= MAX_ITEM_QTY;
      };
      pdpQty.addEventListener('click', function (e) {
        if (!qtyInput) return;
        var val = parseInt(qtyInput.value, 10) || 1;
        if (e.target.closest('[data-pdp-qty-dec]')) clampPdpQty(val - 1);
        if (e.target.closest('[data-pdp-qty-inc]')) clampPdpQty(val + 1);
      });
      if (qtyInput) {
        qtyInput.addEventListener('change', function () {
          clampPdpQty(parseInt(qtyInput.value, 10) || 1);
        });
      }
    }

    /* 10. PDP variant pills synced with hidden <select> + sticky buy bar */
    var stickyBar = document.querySelector('[data-sticky-buy]');
    var stickyPrice = stickyBar && stickyBar.querySelector('[data-sticky-price]');
    var stickySize = stickyBar && stickyBar.querySelector('[data-sticky-size]');
    var stickyAdd = stickyBar && stickyBar.querySelector('[data-sticky-add]');
    var pdpForm = document.querySelector('[data-pdp-form]');

    document.querySelectorAll('[data-variant-pills]').forEach(function (group) {
      var select = document.getElementById(group.getAttribute('data-variant-pills'));
      var priceEl = document.querySelector('[data-product-price]');
      var addBtn = document.querySelector('[data-add-button]');
      if (!select) return;

      group.addEventListener('click', function (e) {
        var pill = e.target.closest('[data-variant-id]');
        if (!pill || pill.disabled) return;
        select.value = pill.getAttribute('data-variant-id');
        select.dispatchEvent(new Event('change', { bubbles: true }));

        group.querySelectorAll('[data-variant-id]').forEach(function (btn) {
          var selected = btn === pill;
          btn.classList.toggle('is-selected', selected);
          btn.setAttribute('aria-pressed', String(selected));
        });

        var pPrice = pill.getAttribute('data-variant-price');
        var pCompare = pill.getAttribute('data-variant-compare');
        var pPct = parseInt(pill.getAttribute('data-variant-pct'), 10) || 0;
        var pAvail = pill.getAttribute('data-variant-available') === 'true';
        var pTitle = pill.getAttribute('data-variant-title');

        if (priceEl && pPrice) {
          var html = '';
          if (pCompare) html += '<s>' + pCompare + '</s> ';
          html += '<strong>' + pPrice + '</strong>';
          if (pPct > 0) html += ' <span class="discount-pill">' + pPct + '% OFF</span>';
          priceEl.innerHTML = html;
        }
        if (addBtn) {
          addBtn.disabled = !pAvail;
          addBtn.innerHTML = (pAvail ? 'ADD TO BAG' : 'SOLD OUT') + ' <span>↗</span>';
        }
        if (stickyPrice && pPrice) stickyPrice.textContent = pPrice;
        if (stickySize && pTitle) stickySize.textContent = pTitle;
        if (stickyAdd) {
          stickyAdd.disabled = !pAvail;
          stickyAdd.textContent = pAvail ? 'ADD TO BAG' : 'SOLD OUT';
        }
      });
    });

    if (stickyAdd && pdpForm) {
      stickyAdd.addEventListener('click', function () {
        if (stickyAdd.disabled) return;
        var mainSubmit = pdpForm.querySelector('[data-add-button]');
        if (typeof pdpForm.requestSubmit === 'function' && mainSubmit) pdpForm.requestSubmit(mainSubmit);
        else pdpForm.submit();
      });
    }

    /* Sticky buy bar visibility observer */
    var buyBox = document.querySelector('[data-pdp-buybox]');
    var siteFooter = document.querySelector('.site-footer');
    if (stickyBar && buyBox && 'IntersectionObserver' in window) {
      var buyVisible = true;
      var footVisible = false;
      var syncSticky = function () {
        var showSticky = !buyVisible && !footVisible;
        stickyBar.hidden = !showSticky;
        document.body.classList.toggle('has-sticky-bar', showSticky);
      };
      new IntersectionObserver(function (entries) {
        buyVisible = entries[0].isIntersecting;
        syncSticky();
      }, { threshold: 0.05 }).observe(buyBox);
      if (siteFooter) {
        new IntersectionObserver(function (entries) {
          footVisible = entries[0].isIntersecting;
          syncSticky();
        }, { threshold: 0.05 }).observe(siteFooter);
      }
    }

    /* 11. PDP Pincode checker */
    var pinBtn = document.querySelector('[data-pincode-check]');
    if (pinBtn) {
      var pinInput = document.getElementById('PdpPincode');
      var pinMsg = document.querySelector('[data-pincode-msg]');
      pinBtn.addEventListener('click', function () {
        if (!pinInput || !pinMsg) return;
        var val = (pinInput.value || '').trim();
        if (!/^[1-9][0-9]{5}$/.test(val)) {
          pinMsg.textContent = 'Enter a valid 6-digit Indian pincode.';
          pinMsg.classList.add('is-err');
        } else {
          pinMsg.textContent = 'Estimated delivery to ' + val + ': 4-7 working days. COD & prepaid available.';
          pinMsg.classList.remove('is-err');
        }
      });
    }

    /* 12. Collection sort & desktop filter auto-submit */
    var sortSelect = document.querySelector('[data-collection-sort]');
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        var url = new URL(window.location.href);
        url.searchParams.set('sort_by', sortSelect.value);
        window.location.href = url.toString();
      });
    }
    var desktopFilterForm = document.querySelector('.collection-sidebar [data-collection-filters]');
    if (desktopFilterForm) {
      desktopFilterForm.addEventListener('change', function (e) {
        if (e.target.type === 'checkbox') desktopFilterForm.submit();
      });
    }

    /* 13. Predictive search */
    var psForm = document.querySelector('[data-predictive-search-form]');
    var psResults = document.querySelector('[data-predictive-results]');
    if (psForm && psResults) {
      var psInput = psForm.querySelector('input[type="search"]');
      var psUrl = psResults.getAttribute('data-ps-url') || '/search/suggest';
      var psTimer = null;
      if (psInput) {
        psInput.addEventListener('input', function () {
          var q = psInput.value.trim();
          window.clearTimeout(psTimer);
          if (q.length < 2) { psResults.innerHTML = ''; return; }
          psTimer = window.setTimeout(function () {
            fetch(psUrl + '?q=' + encodeURIComponent(q) + '&section_id=predictive-search')
              .then(function (r) { return r.text(); })
              .then(function (html) {
                var doc = new DOMParser().parseFromString(html, 'text/html');
                var inner = doc.querySelector('.ps-results-inner');
                psResults.innerHTML = inner ? inner.outerHTML : '';
              })
              .catch(function () {});
          }, 220);
        });
      }
    }

    /* 14. Homepage & Collection category filter pills (supports ?category= URL param) */
    var setupCatFilter = function (barSelector, gridSelector, countSelector) {
      var bar = document.querySelector(barSelector);
      var grid = document.querySelector(gridSelector);
      if (!bar || !grid) return;
      var pills = Array.prototype.slice.call(bar.querySelectorAll('[data-cat]'));
      var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-product-card]'));
      var countEl = countSelector ? document.querySelector(countSelector) : null;

      var applyCat = function (targetCat, updateUrl) {
        var visible = 0;
        pills.forEach(function (p) {
          var on = p.getAttribute('data-cat') === targetCat;
          p.classList.toggle('is-active', on);
          p.setAttribute('aria-selected', String(on));
        });
        cards.forEach(function (card) {
          var match = targetCat === 'all' || card.getAttribute('data-category') === targetCat;
          var show = match && (barSelector !== '[data-cat-filter]' || targetCat !== 'all' || visible < 8);
          card.hidden = !show;
          if (show) visible += 1;
        });
        if (countEl) countEl.textContent = visible + (visible === 1 ? ' piece' : ' pieces');
        if (updateUrl && window.history && window.history.replaceState) {
          var url = new URL(window.location.href);
          if (targetCat === 'all') url.searchParams.delete('category');
          else url.searchParams.set('category', targetCat);
          window.history.replaceState({}, '', url.toString());
        }
      };

      bar.addEventListener('click', function (e) {
        var pill = e.target.closest('[data-cat]');
        if (!pill) return;
        applyCat(pill.getAttribute('data-cat'), barSelector === '[data-collection-cat-filter]');
        if (typeof pill.scrollIntoView === 'function') {
          pill.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
        }
      });

      if (barSelector === '[data-cat-filter]') applyCat('all', false);
      if (barSelector === '[data-collection-cat-filter]') {
        var initCat = new URLSearchParams(window.location.search).get('category');
        if (initCat && pills.some(function (p) { return p.getAttribute('data-cat') === initCat; })) {
          applyCat(initCat, false);
        }
      }
    };
    setupCatFilter('[data-cat-filter]', '[data-home-grid]', null);
    setupCatFilter('[data-collection-cat-filter]', '[data-collection-grid]', '[data-collection-count]');

    /* 14b. Category pill bar horizontal scroll fade & peek */
    document.querySelectorAll('[data-cat-scroll-wrap]').forEach(function (wrap) {
      var scroller = wrap.querySelector('.home-cat-pills');
      if (!scroller) return;
      var syncFade = function () {
        var maxScroll = scroller.scrollWidth - scroller.clientWidth;
        wrap.classList.toggle('has-left-fade', maxScroll > 6 && scroller.scrollLeft > 4);
        wrap.classList.toggle('has-right-fade', maxScroll > 6 && scroller.scrollLeft < maxScroll - 4);
      };
      scroller.addEventListener('scroll', syncFade, { passive: true });
      window.addEventListener('resize', syncFade, { passive: true });
      syncFade();
      if ('IntersectionObserver' in window) {
        var peekObs = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              wrap.classList.add('is-visible');
              peekObs.unobserve(wrap);
            }
          });
        }, { threshold: 0.4 });
        peekObs.observe(wrap);
      }
    });

    /* 15. Footer accordions open on desktop (>= 761px), collapsed on mobile */
    if (window.matchMedia('(min-width: 761px)').matches) {
      document.querySelectorAll('.footer-acc').forEach(function (d) { d.setAttribute('open', ''); });
    }

    /* 15. Instant AJAX Cart quantity stepper (no reload race + max 5 rate limit) */
    var cartForm = document.querySelector('[data-cart-form]');
    var cartBulkNotice = document.querySelector('[data-cart-bulk-notice]');
    if (cartForm) {
      var formatINR = function (cents) {
        var val = (cents / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return 'Rs. ' + val;
      };
      var syncCartItem = function (lineEl, input, nextQty) {
        var clamped = Math.min(MAX_ITEM_QTY, Math.max(0, nextQty));
        if (cartBulkNotice) cartBulkNotice.hidden = nextQty <= MAX_ITEM_QTY;
        input.value = clamped;
        var key = lineEl && lineEl.getAttribute('data-item-key');
        if (!key) { cartForm.submit(); return; }
        var updates = {};
        updates[key] = clamped;
        lineEl.classList.add('is-updating');
        fetch('/cart/update.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ updates: updates })
        })
          .then(function (r) { return r.json(); })
          .then(function (cart) {
            if (clamped === 0 || cart.item_count === 0) {
              window.location.reload();
              return;
            }
            updateBagCount(cart.item_count);
            var h1 = document.querySelector('.cart-header h1');
            if (h1) h1.textContent = 'THE BAG (' + cart.item_count + ')';
            var subEl = cartForm.querySelector('[data-cart-subtotal]');
            if (subEl) subEl.textContent = formatINR(cart.total_price);
            var updatedItem = (cart.items || []).find(function (it) { return it.key === key; });
            if (updatedItem) {
              var lpEl = lineEl.querySelector('[data-line-price]');
              if (lpEl) lpEl.textContent = formatINR(updatedItem.final_line_price);
            }
            lineEl.classList.remove('is-updating');
          })
          .catch(function () {
            lineEl.classList.remove('is-updating');
            cartForm.submit();
          });
      };

      cartForm.addEventListener('click', function (e) {
        var dec = e.target.closest('[data-qty-dec]');
        var inc = e.target.closest('[data-qty-inc]');
        if (!dec && !inc) return;
        var lineEl = e.target.closest('[data-cart-line]');
        var stepper = e.target.closest('[data-qty-stepper]');
        var input = stepper && stepper.querySelector('input[type="number"]');
        if (!input) return;
        var current = parseInt(input.value, 10) || 0;
        syncCartItem(lineEl, input, inc ? current + 1 : current - 1);
      });
      cartForm.addEventListener('change', function (e) {
        if (e.target.matches('input[type="number"]')) {
          var lineEl = e.target.closest('[data-cart-line]');
          syncCartItem(lineEl, e.target, parseInt(e.target.value, 10) || 0);
        }
      });
      cartForm.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && e.target.matches('input[type="number"]')) {
          e.preventDefault();
          var lineEl = e.target.closest('[data-cart-line]');
          syncCartItem(lineEl, e.target, parseInt(e.target.value, 10) || 0);
        }
      });
    }
  });
})();
