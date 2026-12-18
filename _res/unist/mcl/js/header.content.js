$('.m-gnb-btn').on('click', function() {
	$('.m-gnb-wrap').toggleClass('m-gnb-show');
	$('body').toggleClass('over-hidden');
});
$('.dep1 > li > a').on('click', function(e) {
    var $li = $(this).parent('li');
    var $depth2 = $(this).siblings('.dep2');
    if ($depth2.length) {
        e.preventDefault();
        $('.dep1 > li').not($li)
        	.removeClass('active')
        	.find('.dep2')
        	.stop()
        	.slideUp(300);
        $li.toggleClass('active');
        $depth2.stop().slideToggle(300);
    }
});