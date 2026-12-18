$(document).ready(function() {
	let totalSlides = $('.main-visual .swiper-slide').length;
    let mainVisualSwiper = new Swiper('.main-visual', {
        loop: totalSlides > 1,
        speed: 1000,
        autoplay: false,
        pagination: {
            el: '.main-visual-inner .main-visual .pagination',
            clickable: totalSlides > 1,
            renderBullet: function(index, className) {
                return `
					<div class="${className}">
						${String(index+1).padStart(2,'0')}
						<div class="progress"><span></span></div>
					</div>
				`;
            },
        },
        navigation: {
            nextEl: '.main-visual-inner .main-visual .next',
            prevEl: '.main-visual-inner .main-visual .prev',
        },
        watchOverflow: true,
    });
    /* =========================
       VARIABLES
    ========================= */
    let $current = $('.main-visual-inner .main-visual .progress .current');
    let $total = $('.main-visual-inner .main-visual .progress .total');
    let $fill = $('.main-visual-inner .main-visual .progress .fill');
    //let totalSlides = mainVisualSwiper.slides.length - mainVisualSwiper.loopedSlides * 2;
    let duration = 4000;
    let startTime;
    let rafId;
    let paused = false;
    let progressPct = 0;
    /* =========================
       FORMAT NUMBER
    ========================= */
    function num(n) {
        return String(n).padStart(2, '0');
    }
    /* =========================
       UI UPDATE
    ========================= */
    function updateCurrent() {
        let index = (mainVisualSwiper.realIndex % totalSlides) + 1;
        $current.text(num(index));
    }
    $total.text(num(totalSlides));
    /* =========================
       PROGRESS BAR
    ========================= */
    function progress(startPct = 0) {
        cancelAnimationFrame(rafId);
        progressPct = startPct;
        startTime = performance.now() - (startPct / 100) * duration;

        function loop(t) {
            if (paused) return;
            progressPct = ((t - startTime) / duration) * 100;
            $fill.css({
                width: Math.min(progressPct, 100) + '%'
            });
            if (progressPct >= 100) {
                mainVisualSwiper.slideNext();
                updateCurrent();
                progress(0);
            } else {
                rafId = requestAnimationFrame(loop);
            }
        }
        rafId = requestAnimationFrame(loop);
    }
    /* =========================
       EVENTS
    ========================= */
    mainVisualSwiper.on('slideChange', function() {
        updateCurrent();
        progress(0);
    });
    $('.main-visual-inner .main-visual .next, .main-visual-inner .main-visual .prev, .main-visual-inner .main-visual .pagination').on('click', function() {
        progress(0);
    });
    /* =========================
       PAUSE
    ========================= */
    $(".main-visual-inner .main-visual .pause").click(function(e) {
        e.preventDefault();
        paused = true;
        cancelAnimationFrame(rafId);
        $('.main-visual-inner .main-visual .pause').hide();
        $('.main-visual-inner .main-visual .play').show();
    });
    /* =========================
       PLAY
    ========================= */
    $(".main-visual-inner .main-visual .play").click(function(e) {
        e.preventDefault();
        paused = false;
        progress(progressPct);
        $('.main-visual-inner .main-visual .pause').show();
        $('.main-visual-inner .main-visual .play').hide();
    });
    /* =========================
       INIT
    ========================= */
    updateCurrent();
    progress(0);
});
/* Main-only links: retain article queries and future latest items. */
(function(){if([mclDemo("/mcl"),mclDemo("/mcl/"),mclDemo("/mcl/index.html")].indexOf(location.pathname)===-1)return;function fix(){var map={mclDemo("/mcl/members/news.html"):mclDemo("/mcl/news.html"),mclDemo("/mcl/members/gallery.html"):mclDemo("/mcl/gallery.html"),mclDemo("/mcl/members/professor.html"):mclDemo("/mcl/contact-us.html")};document.querySelectorAll(".main-container a[href]").forEach(function(a){var href=a.getAttribute("href"),path=href.split(/[?#]/)[0];if(map[path])a.setAttribute("href",map[path]+href.slice(path.length));});}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fix);else fix();window.addEventListener("load",fix);})();