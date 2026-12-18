const sliderProjects = () => {
    const sliders = document.querySelectorAll(".js-slider-intro");
    if (!sliders.length) return;
    sliders.forEach((container) => {
        const sliderEl = container.querySelector(".main-content-inner04 .swiper");
        if (!sliderEl) return;
        const swiper = new Swiper(sliderEl, {
            loop: true,
            speed: 1000,
            slidesPerView: "auto",
            centeredSlides: true,
            slideToClickedSlide: true,
            grabCursor: true,
            spaceBetween: 0,
            navigation: {
                nextEl: container.querySelector(".main-content-inner04 .swiper-button-next"),
                prevEl: container.querySelector(".main-content-inner04 .swiper-button-prev"),
            },
        });
        const updateSpace = () => {
            const space = window.innerWidth < 768.98 ? 30 : -96;
            swiper.params.spaceBetween = space;
            swiper.update();
        };
        updateSpace();
        window.addEventListener("resize", updateSpace);
    });
};
sliderProjects();