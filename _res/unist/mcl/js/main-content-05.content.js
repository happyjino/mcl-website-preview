const innerSwiper05 = new Swiper('.main-content-inner05 .inner05-swiper', {
	slidesPerView: 'auto',
	loop: true,
	spaceBetween: 12,
	centeredSlidesBounds: true,
	speed: 1000,
	autoplay: {
		delay: 4000,
		disableOnInteraction: false,
	},
	navigation: {
		prevEl: '.main-content-inner05 .inner05-control .prev',
		nextEl: '.main-content-inner05 .inner05-control .next',
	},
	breakpoints: {
		1024: {
			centeredSlides: true,
		}
	}
});