function scrollTopBtn() {
	if ($(window).scrollTop() > 300) {
		$('.scroll-top').fadeIn();
	} else {
		$('.scroll-top').fadeOut();
	}
}
$(window).on('scroll', scrollTopBtn);
scrollTopBtn();
$('.scroll-top').on('click', function() {
	$('html, body').animate({
		scrollTop: 0
	}, 500);
});