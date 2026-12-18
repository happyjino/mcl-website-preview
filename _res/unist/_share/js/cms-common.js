$(document).ready(function() {
	function runCustomSelect() {
		$('#tab_select, #category-op').each(function() {
			var $this = $(this),
				selectOptions = $this.children('option').length;

			$this.addClass('hide-select');
			$this.wrap('<div class="select"></div>');
			$this.after('<div class="custom-select"></div>');

			var $customSelect = $this.next('div.custom-select');
			$customSelect.text($this.children('option:selected').text());

			var $optionlist = $('<ul />', {
				'class': 'select-options'
			}).insertAfter($customSelect);

			$optionlist.hide();
			
			//외부링크 클래스 추가 260206
			for (var i = 0; i < selectOptions; i++) {
				/*
				$('<li />', {
					text: $this.children('option').eq(i).text(),
					rel: $this.children('option').eq(i).val()
				}).appendTo($optionlist);*/
				var $opt = $this.children('option').eq(i);
    			var val = $opt.val();
    			var $li = $('<li />', {
        			text: $opt.text(),
        			rel: val
    			});
    			// Add class for external links
   		 		if (val && (val.indexOf("http://") === 0 || val.indexOf("https://") === 0)) {
        			$li.addClass("link-op");
					$li.html('<span>' + $opt.text() + '</span>');
    			}
    			$li.appendTo($optionlist);
			}
			

			var $optionlistItems = $optionlist.children('li');

			var currentValue = $this.val();
			$optionlistItems.each(function() {
				if ($(this).attr('rel') === currentValue) {
					$(this).addClass('active');
				}
			});

			$customSelect.click(function(e) {
				e.stopPropagation();
				$('div.custom-select.active').not(this).each(function() {
					$(this).removeClass('active').next('ul.select-options').hide();
				});
				$(this).toggleClass('active').next('ul.select-options').slideToggle();
			});

			$optionlistItems.click(function(e) {
				e.stopPropagation();
				var selectedText = $(this).text();
				var selectedValue = $(this).attr('rel');

				$customSelect.text(selectedText).removeClass('active');
				$this.val(selectedValue);
				$optionlist.hide();

				$optionlistItems.removeClass('active');
				$(this).addClass('active');
				
				//window.location.href = selectedValue;
				
				//외부링크 클래스 추가 260206
				if ($(this).hasClass('link-op')) {
					window.open(selectedValue, "_blank");
				} else {
					let isTabBoard = $('#isTabBoard').val();
					let isGraduateSchoolNewsBoard = $('#isGraduateSchoolNewsBoard').val();
					let isCourseType01 = $('#isCourseType01').val();
					if (isTabBoard == 'yes')
					{
						let searchKey = $('#search_key').val();
						let searchVal = $('.board_search_val').val();
						window.location.href = selectedValue + '&srSearchVal=' + searchVal + '&srSearchKey=' + searchKey;
					}
					else if (isGraduateSchoolNewsBoard == 'yes')
					{
						let searchKey = $('#search_key').val();
						let searchVal = $('.board_search_val').val();
						let srSearchSchedule = $('#srSearchSchedule').val();
						window.location.href = selectedValue + '&srSearchVal=' + searchVal + '&srSearchKey=' + searchKey + '&srSearchSchedule=' + srSearchSchedule;
					}
					else if (isCourseType01 == 'yes')
					{
						let searchKey = $('#search_key').val();
						let searchVal = $('.board_search_val').val();
						let srSearchLab = $('#srSearchLab').val();
						let srSearchEquipCate = $('#srSearchEquipCate').val();
						let srSearchEquip = $('#srSearchEquip').val();
						window.location.href = selectedValue + '&srSearchVal=' + searchVal + '&srSearchKey=' + searchKey + '&srSearchLab=' + srSearchLab + '&srSearchEquipCate=' + srSearchEquipCate + '&srSearchEquip=' + srSearchEquip;
					}
					else
					{
						window.location.href = selectedValue;
					}
				}
			});

			$(document).click(function() {
				$customSelect.removeClass('active');
				$optionlist.hide();
			});
		});
	}

	function checkAndRun() {
		if ($(window).width() <= 1024 && !$('select').hasClass('hide-select')) {
			runCustomSelect();
		}
	}
	checkAndRun();
	$(window).resize(function() {
		checkAndRun();
	});
});

$(document).ready(function(){
	App.LnbSlide.init();
});

//-----------------------------------------------------------------------------------------
//Lnb Slide
//-----------------------------------------------------------------------------------------
App.LnbSlide = function(){
	var self;
	var $lnbDep02;
	return {
		init: function(){
			self = this;
			$lnbDep02 = $(".lnb-menu > li > a");

			$(".lnb-menu > li").each(function(){
				if($(this).has('.active').length > 0){
					$(this).addClass('active');
					$(this).find(".lnb-depth02").show();
				}

				if($(this).has('.lnb-depth02').length > 0){
					$(this).addClass('has-depth02');
					$(this).children('a').attr({'href' : '#none'})
				}
			});

			$lnbDep02.click(self.onClick);
		},

		onClick: function(){
			if($(this).attr("href") == "#none"){

				var $curLi = $(this).parent("li");
				var $allHas = $curLi.siblings(".has-depth02");

				$allHas.removeClass("active")
					.children("a").removeClass("active");
				$allHas.find(".lnb-depth02").stop(true, true).slideUp();

				// toggle hiện tại
				if($curLi.find(".lnb-depth02").is(":visible")){
					$curLi.find(".lnb-depth02").stop(true, true).slideUp();
					$curLi.removeClass("active");
					$(this).removeClass("active");
				}else{
					$curLi.find(".lnb-depth02").stop(true, true).slideDown();
					$curLi.addClass("active");
					$(this).addClass("active");
				}

				return false;
			}
		}
	}
}();



/*tab-page*/
$(function () {
	const isMobile = () =>
	(window.matchMedia && window.matchMedia('(max-width: 1024px)').matches) || window.innerWidth <= 1024;
	const ensureBtnTextSpan = ($btn) => {
		if (!$btn || !$btn.length) return null;

		let $span = $btn.children('span.btn-txt').first();
		if (!$span.length) {
			$btn.contents().filter(function () { return this.nodeType === 3; }).remove();
			$span = $('<span class="btn-txt"></span>');
			$btn.prepend($span);
		}
		return $span;
	};

	const showTabContent = ($wrap, href) => {
		const $box = $wrap.closest('.con-box');
		const $conWrap = $box.find('[data-mode-tab="con"]').first();
		if (!$conWrap.length) return;

		const targetId = (href || '').replace('#', '').trim();
		if (!targetId) return;

		$conWrap.find('.tabcont').hide();
		$conWrap.find('#' + targetId).show();
	};

	const openUl = ($wrap) => {
		const $ul = $wrap.children('ul');
		$wrap.addClass('open').find('> button').attr('aria-expanded', 'true');
		if (isMobile()) $ul.stop(true, true).slideDown(180);
	};
	const closeUl = ($wrap) => {
		const $ul = $wrap.children('ul');
		$wrap.removeClass('open').find('> button').attr('aria-expanded', 'false');
		if (isMobile()) $ul.stop(true, true).slideUp(180);
	};

	const syncByBreakpoint = () => {
		$('.tab-area1[data-mode-tab="btn"]').each(function () {
			const $wrap = $(this);
			const $ul = $wrap.children('ul');
			const $btn = $wrap.find('> button');

			if (!isMobile()) {
				$ul.stop(true, true);
				$ul.css('display', '');
				$btn.attr('aria-expanded', 'false');
				$wrap.removeClass('open');
			} else {
				if ($wrap.hasClass('open')) $ul.show();
				else $ul.hide();
			}
		});
	};

	const initActiveTabs = () => {
		$('.tab-area1[data-mode-tab="btn"]').each(function () {
			const $wrap = $(this);
			const $btn = $wrap.find('> button');

			let $active = $wrap.find('li a.active').first();
			if (!$active.length) {
				$active = $wrap.find('li a').first().addClass('active').attr('title', '선택됨');
			}

			const tabText = $active.text().trim();
			const href = $active.attr('href');

			$wrap.find('.tit-tab').text(tabText);

			const $btnTxt = ensureBtnTextSpan($btn);
			if ($btnTxt) $btnTxt.text(tabText);

			showTabContent($wrap, href);
		});
	};

	syncByBreakpoint();
	initActiveTabs();

	$(document).on('click', '.tab-area1[data-mode-tab="btn"] > button', function (e) {
		e.preventDefault();

		if (!isMobile()) return false;

		const $wrap = $(this).closest('.tab-area1');
		const open = !$wrap.hasClass('open');

		if (open) openUl($wrap);
		else closeUl($wrap);

		return false;
	});

	$(document).on('click', '.tab-area1[data-mode-tab="btn"] li a', function (e) {
		e.preventDefault();

		const $a = $(this);
		const tabText = $a.text().trim();
		const $wrap = $a.closest('.tab-area1');
		const $btn = $wrap.find('> button');

		$a.addClass('active').attr('title', '선택됨')
			.parent().siblings().find('a').removeClass('active').removeAttr('title');

		$wrap.find('.tit-tab').text(tabText);

		const $btnTxt = ensureBtnTextSpan($btn);
		if ($btnTxt) $btnTxt.text(tabText);

		showTabContent($wrap, $a.attr('href'));

		if (isMobile()) closeUl($wrap);

		return false;
	});

	let t;
	$(window).on('resize', function () {
		clearTimeout(t);
		t = setTimeout(function () {
			syncByBreakpoint();
			initActiveTabs();
		}, 100);
	});
});

$('.campus-map .search-form-wrap > button').on('click', function () {

	const $wrap = $('.campus-map .search-inner');

	$wrap.stop().slideToggle(300); // 300ms

	// aria
	const expanded = $(this).attr('aria-expanded') === 'true';
	$(this).attr('aria-expanded', !expanded);
});



/*Since I can't change the JavaScript from the backend, I'm adding the changes here.*/

$(document).on("click", ".js-newsletter", function (e) {
	e.preventDefault();
	$($(this).attr('href')).attr('data-lenis-prevent', '');
});


/*Convert selectbox for calendar page*/
$(function () {

	$(".calendar-wrap .select-box select").each(function () {

		const $select = $(this);
		const $wrapper = $("<div class='js-custom-select'></div>");
		const $selected = $("<div class='js-selected'></div>");
		const $optionsWrap = $("<div class='js-options-wrap'></div>");
		const $list = $("<ul class='js-options' data-lenis-prevent></ul>");

		$selected.text($select.find("option:selected").text());

		$select.find("option").each(function () {

			const $opt = $(this);
			const $li = $("<li></li>");

			$li.text($opt.text());
			$li.attr("data-value", $opt.val());

			if ($opt.is(":selected")) $li.addClass("active");

			$li.on("click", function () {

				$select.val($opt.val())[0].dispatchEvent(
					new Event('change', { bubbles: true })
				);

				$selected.text($opt.text());

				$list.find("li").removeClass("active");
				$(this).addClass("active");

				$optionsWrap.removeClass("open");
			});

			$list.append($li);
		});

		// toggle dropdown
		$selected.on("click", function (e) {
			e.stopPropagation();
			$(".js-options-wrap").not($optionsWrap).removeClass("open");
			$optionsWrap.toggleClass("open");
		});


		// close when click outside
		$(document).on("click", function () {
			$optionsWrap.removeClass("open");
		});



		// SYNC when value changed by external JS (calendar)
		function syncCustomSelect() {
			const value = $select.val();
			const text = $select.find("option:selected").text();

			$selected.text(text);
			$list.find("li").removeClass("active");
			$list.find(`li[data-value="${value}"]`).addClass("active");
		}

		let lastValue = $select.val();

		setInterval(function () {
			const currentValue = $select.val();
			if (currentValue !== lastValue) {
				lastValue = currentValue;
				syncCustomSelect();
			}
		}, 100);


		$select.hide();

		$wrapper.insertBefore($select);
		$wrapper.append($selected);
		$optionsWrap.append($list);
		$wrapper.append($optionsWrap);

	});
});


/* 팝업 관리 */
$(document).on('click', '.layer-popup-wrap .btn-layer-close', function () {
    $(this).closest('.layer-popup-wrap')
        .addClass('hide-pop');
});

$('.layer-popup-wrap').not('[data-lenis-prevent]').attr('data-lenis-prevent', 'true');

$(document).ready(function() {
  $('a[href^="mailto:"]').each(function() {
    var text = $(this).text();
    if (text.indexOf('@') !== -1) {
      var parts = text.split('@');
      // 아이디 부분(parts[0])은 그대로 두고, 도메인 부분(parts[1])만 소문자로 변환
      $(this).text(parts[0] + '@' + parts[1].toLowerCase());
    }
  });
});

/* 레이어 팝업 2개 이상이면 그리드로 묶어 나란히 띄운다(모든 사이트 공통).
   cms.js 의 PopupCtrl.init 이 닫힌 팝업을 제거한 뒤 실행되도록 jQuery ready 로 등록한다. */
$(function () {
	var popups = document.querySelectorAll('body > .layer-popup-wrap[data-popup-container]');
	if (popups.length < 2) return;

	var overlay = document.createElement('div');
	overlay.className = 'layer-popup-overlay';
	overlay.setAttribute('data-lenis-prevent', '');
	var grid = document.createElement('div');
	grid.className = 'layer-popup-grid';
	overlay.appendChild(grid);
	popups[0].parentNode.insertBefore(overlay, popups[0]);
	for (var i = 0; i < popups.length; i++) grid.appendChild(popups[i]);
});

/* 교원 템플릿(temp-faculty01/02) 모바일 메뉴: 메뉴명은 페이지 이동, 화살표 버튼은 하위메뉴 열기/닫기.
   사이트마다 복사된 header/gnb.content.js 는 메뉴명 클릭을 토글로 막으므로, 버튼은 그 핸들러를 호출하고
   메뉴명 실제 클릭은 캡처 단계에서 그 핸들러까지 가지 않게 해 링크 이동만 일어나게 한다. */
$(function () {
	var isTemp01 = $('body').hasClass('temp-faculty01');
	var isTemp02 = $('body').hasClass('temp-faculty02');
	if (!isTemp01 && !isTemp02) return;

	// temp01 은 3뎁스까지, temp02 는 1뎁스만 하위메뉴를 가진다(사이트가 덧붙인 하위 목록은 건드리지 않는다).
	var $items = isTemp01 ? $('.m-gnb li') : $('.m-gnb-wrap .dep1 > li');
	var openClass = isTemp01 ? 'open' : 'active';

	function isRealLink(a) {
		var href = (a.getAttribute('href') || '').trim();
		return href !== '' && href.charAt(0) !== '#' && href.toLowerCase().indexOf('javascript:') !== 0;
	}

	$items.each(function () {
		var $li = $(this), $a = $li.children('a').first(), $sub = $li.children('ul').first();
		if (!$a.length || !$sub.length || !isRealLink($a[0])) return;

		// 메뉴명 클릭은 아래 캡처 핸들러가 페이지 이동으로 처리한다.
		$li.addClass('m-dep-link');

		// 하위메뉴가 비어 있으면(숨김 처리 등) 화살표 없이 링크로만 둔다.
		if (!$sub.children('li').length) {
			$li.addClass('m-dep-empty');
			return;
		}

		// 사이트 스크립트가 $a.next('ul') 로 하위메뉴를 찾으므로 버튼은 링크 앞에 둔다(배치는 CSS grid).
		var $btn = $('<button type="button" class="m-dep-toggle"></button>')
			.attr('aria-label', $.trim($a.text()) + ' 하위메뉴')
			.attr('aria-expanded', $sub.is(':visible') ? 'true' : 'false');
		$a.before($btn);

		$btn.on('click', function (e) {
			e.preventDefault();
			var willOpen = !$sub.is(':visible');
			var ev = $.Event('click');
			$a.trigger(ev); // 사이트 토글 실행. jQuery 는 <a> 의 trigger 에서 실제 이동을 하지 않는다

			// 사이트 스크립트가 이 메뉴를 토글하지 않으면(예외 처리한 메뉴) 직접 연다.
			if (!ev.isDefaultPrevented()) {
				$li.toggleClass(openClass, willOpen);
				if (isTemp01) $a.toggleClass('selected', willOpen);
				$sub.stop(true, true)[willOpen ? 'slideDown' : 'slideUp'](300);
			}
			$btn.attr('aria-expanded', willOpen ? 'true' : 'false');
		});
	});

	document.addEventListener('click', function (e) {
		var a = e.target.closest ? e.target.closest('a') : null;
		if (!a || !a.parentElement || !a.parentElement.classList.contains('m-dep-link')) return;
		e.stopPropagation(); // 토글 핸들러로 전달하지 않음 → 기본 동작(페이지 이동)만 수행
	}, true);
});
