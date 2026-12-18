/* MCL-002: move the CMS left menu into the header and apply the lab menu order.
   The faculty template still prints the menu in the left column. This runs before
   DOMContentLoaded so the shared mobile-menu buttons attach to the reordered items. */
(function () {
	var header = document.querySelector('body.mcl-site .header-inner');
	if (!header || header.getAttribute('data-mcl-nav') === 'ready') return;
	header.setAttribute('data-mcl-nav', 'ready');

	var textLogo = null;
	var logos = header.querySelectorAll('h1.logo');
	for (var i = 0; i < logos.length; i++) {
		if (!logos[i].querySelector('img')) textLogo = logos[i];
	}
	if (textLogo && !textLogo.querySelector('a')) {
		var name = textLogo.textContent.replace(/\s+/g, ' ').trim();
		var link = document.createElement('a');
		link.href = mclDemo('/mcl');
		link.className = 'mcl-brand';
		var mark = document.createElement('span');
		mark.className = 'mcl-brand-mark';
		mark.textContent = 'MCL';
		var full = document.createElement('span');
		full.className = 'mcl-brand-name';
		full.textContent = name || 'Materials and Chemistry Laboratory';
		link.appendChild(mark);
		link.appendChild(full);
		textLogo.textContent = '';
		textLogo.appendChild(link);
	}

	var gnb = document.querySelector('.gnb-box-left');
	if (gnb && !header.contains(gnb)) header.appendChild(gnb);

	var order = ['4520', '4521', '4516', '4530', '4529', '4531'];
	['lnb-menu-', 'mobile-menu-'].forEach(function (prefix) {
		var first = document.getElementById(prefix + order[0]);
		if (!first) return;
		var ul = first.closest('ul');
		if (!ul) return;
		order.forEach(function (id) {
			var a = document.getElementById(prefix + id);
			if (a && a.parentElement && a.parentElement.parentElement === ul) ul.appendChild(a.parentElement);
		});
	});

	document.querySelectorAll('.gnb-box-left a.active, .m-gnb-wrap a.active').forEach(function (a) {
		a.setAttribute('aria-current', 'page');
	});

	var pub = document.getElementById('lnb-menu-4521');
	if (pub && pub.parentElement) {
		var item = pub.parentElement;
		pub.setAttribute('aria-haspopup', 'true');
		pub.setAttribute('aria-expanded', 'false');
		function setOpen(on) {
			item.classList.toggle('open', on);
			pub.setAttribute('aria-expanded', on ? 'true' : 'false');
		}
		pub.addEventListener('keydown', function (e) {
			if (e.key === 'ArrowDown') {
				var firstLink = item.querySelector('.depth02 a');
				if (!firstLink) return;
				e.preventDefault();
				setOpen(true);
				firstLink.focus();
			} else if (e.key === 'Escape') {
				setOpen(false);
			}
		});
		item.addEventListener('keydown', function (e) {
			if (e.key !== 'Escape') return;
			setOpen(false);
			pub.focus();
		});
		item.addEventListener('focusout', function (e) {
			if (!item.contains(e.relatedTarget)) setOpen(false);
		});
	}

	var menuBtn = document.querySelector('.m-gnb-btn');
	var menu = document.querySelector('.m-gnb-wrap');
	if (menuBtn && menu) {
		if (!menu.id) menu.id = 'mcl-mobile-nav';
		menuBtn.setAttribute('aria-controls', menu.id);
		menuBtn.setAttribute('aria-expanded', 'false');
		menu.addEventListener('keydown', function (e) {
			if (e.key === 'Escape') {
				menu.classList.remove('m-gnb-show');
				document.body.classList.remove('over-hidden');
				menuBtn.setAttribute('aria-expanded', 'false');
				menuBtn.focus();
				return;
			}
			if (e.key !== 'Tab' || !menu.classList.contains('m-gnb-show')) return;
			var focusable = menu.querySelectorAll('a, button');
			if (!focusable.length) return;
			var firstItem = focusable[0];
			var lastItem = focusable[focusable.length - 1];
			if (e.shiftKey && document.activeElement === firstItem) {
				e.preventDefault();
				menuBtn.focus();
			} else if (!e.shiftKey && document.activeElement === lastItem) {
				e.preventDefault();
				menuBtn.focus();
			}
		});
		menuBtn.addEventListener('click', function () {
			setTimeout(function () {
				var open = menu.classList.contains('m-gnb-show');
				menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
				if (open) {
					var firstLink = menu.querySelector('.dep1 > li > a');
					if (firstLink) firstLink.focus();
				}
			}, 0);
		});
	}
})();
/* MCL-003: review hero. The CMS welcome copy and slideshow stay in the widget markup. */
(function () {
	var inner = document.querySelector('body.mcl-site .main-visual-inner');
	if (!inner || inner.querySelector('.mcl-hero')) return;

	var hero = document.createElement('section');
	hero.className = 'mcl-hero';
	hero.setAttribute('aria-label', 'Laboratory introduction');

	var copy = document.createElement('div');
	copy.className = 'mcl-hero-copy';

	var eyebrow = document.createElement('p');
	eyebrow.className = 'mcl-hero-eyebrow';
	eyebrow.textContent = 'Materials and Chemistry Laboratory';

	var title = document.createElement('h2');
	title.className = 'mcl-hero-title';
	title.textContent = 'Engineering Nanomaterials for Energy and Life.';

	var desc = document.createElement('p');
	desc.className = 'mcl-hero-desc';
	desc.textContent = 'We design and synthesize functional nanomaterials, engineering their structures and surfaces for energy and biomedical applications.';

	var actions = document.createElement('div');
	actions.className = 'mcl-hero-actions';

	function makeLink(href, className, label) {
		var link = document.createElement('a');
		link.href = href;
		link.className = className;
		link.textContent = label;
		return link;
	}
	actions.appendChild(makeLink(mclDemo('/mcl/members/research.html'), 'mcl-hero-primary', 'Explore Research'));
	actions.appendChild(makeLink(mclDemo('/mcl/papers.html'), 'mcl-hero-secondary', 'View Publications'));

	copy.appendChild(eyebrow);
	copy.appendChild(title);
	copy.appendChild(desc);
	copy.appendChild(actions);

	var figure = document.createElement('figure');
	figure.className = 'mcl-hero-figure';
	var img = document.createElement('img');
	img.src = mclDemo('/_res/unist/mcl/img/common/hero-core-shell.png');
	img.alt = 'Electron micrograph of core-shell nanostructures beside vials of quantum dots luminescing blue, orange, green, and red.';
	figure.appendChild(img);

	hero.appendChild(copy);
	hero.appendChild(figure);
	inner.insertBefore(hero, inner.firstChild);

	[inner.querySelector('.main-visual'), inner.querySelector(':scope > .txt')].forEach(function (node) {
		if (!node) return;
		node.setAttribute('data-mcl-preserved', 'true');
		node.setAttribute('aria-hidden', 'true');
		node.setAttribute('inert', '');
	});
})();
/* MCL-004: compose the home page from existing widget content. Source nodes stay in the DOM. */
(function () {
	var main = document.querySelector('body.mcl-site .main-right');
	if (!main || !main.querySelector('.main-visual-wrap') || main.querySelector('[data-mcl-home]')) return;
	main.setAttribute('data-mcl-home', 'ready');

	function el(tag, className, text) {
		var node = document.createElement(tag);
		if (className) node.className = className;
		if (text) node.textContent = text;
		return node;
	}
	function band(id, kicker, title) {
		var section = el('section', 'mcl-band');
		section.id = id;
		var head = el('div', 'mcl-band-head');
		head.appendChild(el('p', 'mcl-kicker', kicker));
		head.appendChild(el('h2', 'mcl-band-title', title));
		section.appendChild(head);
		return section;
	}

	['.main-content-wrap01', '.main-content-wrap02'].forEach(function (selector) {
		var slot = main.querySelector(selector);
		if (slot && !slot.textContent.trim()) slot.hidden = true;
	});

	var areas = band('research-areas', 'Research', 'Research Areas');
	var areaList = el('div', 'mcl-areas');
	[
		{
			href: mclDemo('/mcl/members/research.html#mcl-research-panel-0'),
			img: mclDemo('/_res/unist/mcl/img/content/16-195373e2.png'),
			alt: 'Schlenk-line synthesis beside electron micrographs of nanospheres, nanowires, nanoplates, and assembled structures.',
			title: 'Designed Synthesis of New Nanomaterials',
			text: 'For the design and synthesis of new nanoparticles, we consider various variables and precisely control them to discover new nanomaterials with desired properties and explore their emergent properties.'
		},
		{
			href: mclDemo('/mcl/members/research.html#mcl-research-panel-1'),
			img: mclDemo('/_res/unist/mcl/img/content/research-figure-1.png'),
			alt: 'Graphical abstract for engineering quantum dot surfaces.',
			title: 'Surface Engineering of Nanocrystals',
			text: 'We develop ligand designs that respond to external stimuli and can support specific targeting, and we control surface ligands for diagnostic and optoelectronic use.'
		},
		{
			href: mclDemo('/mcl/members/research.html#mcl-research-panel-2'),
			img: mclDemo('/_res/unist/mcl/img/content/Amine-assisted-catechol-based-nanocoating-on-ultrasmall-iron-65cc843e.png'),
			alt: 'Graphical abstract for iron oxide nanoparticles used in angiography.',
			title: 'Biomedical Applications of Nanomaterials',
			text: 'The laboratory applies nanomaterials to biosensors, optical imaging of cancer cells with quantum dots, and magnetic resonance imaging with iron oxide nanoparticles.'
		}
	].forEach(function (item) {
		var card = el('a', 'mcl-area');
		card.href = item.href;
		var figure = el('figure', 'mcl-area-figure');
		var img = el('img');
		img.src = item.img;
		img.alt = item.alt;
		figure.appendChild(img);
		card.appendChild(figure);
		card.appendChild(el('h3', 'mcl-area-title', item.title));
		card.appendChild(el('p', 'mcl-area-text', item.text));
		areaList.appendChild(card);
	});
	areas.appendChild(areaList);

	var pubs = band('featured-publications', 'Publications', 'Featured Publications');
	var pubList = el('div', 'mcl-pubs');
	/* Temporary homepage selection. Paper-list numbers 109, 106, 107, and 104 stay on the Papers page. */
	[
		['Top-Down Synthesis of Wurtzite Gallium Nitride Colloidal Quantum Dots via Defect-Driven Fragmentation', 'Small Methods, 2026', 'https://doi.org/10.1002/smtd.70956', mclDemo('/_res/unist/mcl/img/content/-EC-8A-A4-ED-81-AC-EB-A6-B0-EC-83-B7-2026-08-21-112229-be7007e0.png')],
		['Enhanced Performance of Optoelectronic Devices Using Metal Chalcogenide Complex Ligands-Capped InAs/ZnSe Quantum Dots as Electron Transport Layers', 'Adv. Energy Mater., 2026', 'https://doi.org/10.1002/aenm.71142', mclDemo('/_res/unist/mcl/img/content/-ED-99-94-EB-A9-B4--EC-BA-A1-EC-B2-98-2026-06-04-174053-58a3748b.png')],
		['Engineering quantum dot surfaces to preserve protein-DNA interactions for single-molecule visualization', 'Nano Convergence, 2026', 'https://doi.org/10.1186/s40580-026-00556-y', mclDemo('/_res/unist/mcl/img/content/research-figure-1.png')],
		['Seed-Mediated Anisotropic Growth of One-Dimensional Cs5Cu3Cl6I2 Nanorods and Their Polarization-Dependent Optical Response', 'Chem. Mater., 2026', 'https://doi.org/10.1021/acs.chemmater.5c02810', mclDemo('/_res/unist/mcl/img/content/images_large_cm5c02810_0006-fddf6c2f.jpeg')]
	].forEach(function (row) {
		var article = el('article', 'mcl-pub');
		var figure = el('figure', 'mcl-pub-figure');
		var img = el('img');
		img.src = row[3];
		img.alt = '';
		figure.appendChild(img);
		var body = el('div', 'mcl-pub-body');
		var title = el('h3', 'mcl-pub-title');
		var titleLink = el('a', null, row[0]);
		titleLink.href = mclDemo('/mcl/papers.html');
		title.appendChild(titleLink);
		body.appendChild(title);
		body.appendChild(el('p', 'mcl-pub-meta', row[1]));
		var doi = el('a', 'mcl-pub-doi', 'DOI');
		doi.href = row[2];
		doi.target = '_blank';
		doi.rel = 'noopener';
		body.appendChild(doi);
		article.appendChild(figure);
		article.appendChild(body);
		pubList.appendChild(article);
	});
	pubs.appendChild(pubList);
	var morePubs = el('a', 'mcl-text-link', 'View All Publications');
	morePubs.href = mclDemo('/mcl/papers.html');
	pubs.appendChild(morePubs);

	var visual = main.querySelector('.main-visual-wrap');
	visual.insertAdjacentElement('afterend', pubs);
	visual.insertAdjacentElement('afterend', areas);

	var newsTitle = main.querySelector('.main-content-inner03 .main-title');
	if (newsTitle) newsTitle.textContent = 'News';
	main.querySelectorAll('.main-content-inner03 a[href*="members/news.do"]').forEach(function (link) {
		link.href = link.href.replace(mclDemo('/mcl/members/news.html'), mclDemo('/mcl/news.html'));
	});
	var newsList = main.querySelector('.inner03-list');
	if (newsList) {
		Array.prototype.forEach.call(newsList.children, function (item, index) {
			if (index > 2) item.hidden = true;
		});
	}
	var newsMore = main.querySelector('.main-content-inner03 .main-more');
	if (newsMore) {
		newsMore.textContent = 'View All News';
		newsMore.href = mclDemo('/mcl/news.html');
	}

	var galleryTitle = main.querySelector('.main-content-inner04 .main-title');
	if (galleryTitle) galleryTitle.textContent = 'Life at MCL';
	var galleryShown = 0;
	main.querySelectorAll('.main-content-inner04 .swiper-slide').forEach(function (slide) {
		if (slide.classList.contains('swiper-slide-duplicate')) return;
		var image = slide.querySelector('img');
		var src = image ? (image.getAttribute('src') || '') : '';
		if (src.indexOf('img-board-dummy') !== -1 || galleryShown >= 3) slide.hidden = true;
		else galleryShown += 1;
	});
	main.querySelectorAll('.main-content-inner04 a[href*="members/gallery.do"]').forEach(function (link) {
		link.href = link.href.replace(mclDemo('/mcl/members/gallery.html'), mclDemo('/mcl/gallery.html'));
	});
	var galleryMore = main.querySelector('.main-content-inner04 .main-more');
	if (galleryMore) {
		galleryMore.textContent = 'View Gallery';
		galleryMore.href = mclDemo('/mcl/gallery.html');
	}
	var lifeWrap = main.querySelector('.main-content-wrap04');
	var newsWrap = main.querySelector('.main-content-wrap03');
	if (lifeWrap && newsWrap && newsWrap.parentNode) newsWrap.parentNode.insertBefore(lifeWrap, newsWrap);

	var partnerTitle = main.querySelector('.main-content-inner05 .main-title');
	if (partnerTitle) partnerTitle.textContent = 'Partners';
	var seenPartner = Object.create(null);
	main.querySelectorAll('.inner05-swiper .swiper-slide').forEach(function (slide) {
		var image = slide.querySelector('img');
		var src = image ? (image.getAttribute('src') || '') : '';
		var key = src.indexOf('content05-logo01.png') !== -1 || src.indexOf('content05-logo05.png') !== -1 ? 'msit' : src;
		if (!key || seenPartner[key]) slide.hidden = true;
		else seenPartner[key] = true;
	});

	var join = document.querySelector('.main-content-wrap06');
	var partners = main.querySelector('.main-content-wrap05');
	if (join && partners && partners.parentNode) partners.parentNode.insertBefore(join, partners);
	var joinInner = document.querySelector('.main-content-inner06');
	if (joinInner && !joinInner.querySelector('.mcl-join-links')) {
		var button = joinInner.querySelector('.inner06-button');
		if (button) {
			button.href = mclDemo('/mcl/contact-us.html');
			button.textContent = 'Contact the laboratory';
		}
		var links = el('div', 'mcl-join-links');
		if (button) links.appendChild(button);
		var members = el('a', 'inner06-button mcl-join-secondary', 'Meet the members');
		members.href = mclDemo('/mcl/members.html');
		links.appendChild(members);
		joinInner.appendChild(links);
		joinInner.appendChild(el('p', 'mcl-join-meta', 'Building 104, UNIST. Email jnpark@unist.ac.kr.'));
	}

})();
(function () {
	var footer = document.querySelector('body.mcl-site .footer-bottom');
	if (!footer || footer.querySelector('.mcl-footer-nav')) return;
	var nav = document.createElement('nav');
	nav.className = 'mcl-footer-nav';
	nav.setAttribute('aria-label', 'Footer');
	[
		['Research', mclDemo('/mcl/members/research.html')],
		['Papers', mclDemo('/mcl/papers.html')],
		['Patents', mclDemo('/mcl/patents.html')],
		['Members', mclDemo('/mcl/members.html')],
		['News', mclDemo('/mcl/news.html')],
		['Gallery', mclDemo('/mcl/gallery.html')],
		['Contact', mclDemo('/mcl/contact-us.html')]
	].forEach(function (item) {
		var link = document.createElement('a');
		link.href = item[1];
		link.textContent = item[0];
		nav.appendChild(link);
	});
	footer.insertBefore(nav, footer.firstChild);
})();
$(window).on('load', function() {
    if ($('body').hasClass('aos')) {
        AOS.init({
            duration: 800,
            easing: 'ease',
            delay: 100,
            offset: window.innerWidth < 768 ? 0 : 80,
        });
    }
});
/* Content tabs. Research panels stay visible and the tabs scroll to them. Member tabs still switch panels. */
document.addEventListener('DOMContentLoaded', function () {
	document.querySelectorAll('.migration-tabs').forEach(function (root) {
		var tabs = Array.from(root.querySelectorAll('[role="tab"]'));
		var stacked = tabs.some(function (tab) { return (tab.id || '').indexOf('mcl-research-tab') === 0; });
		function activate(tab, hash) {
			tabs.forEach(function (item) {
				var on = item === tab;
				item.setAttribute('aria-selected', on ? 'true' : 'false');
				item.tabIndex = on ? 0 : -1;
				var panel = document.getElementById(item.getAttribute('aria-controls'));
				if (!panel) return;
				panel.hidden = stacked ? false : !on;
			});
			if (!hash) return;
			var id = tab.getAttribute('aria-controls');
			history.replaceState(null, '', '#' + id);
			if (stacked) {
				var target = document.getElementById(id);
				if (target) target.scrollIntoView({ block: 'start' });
			}
		}
		tabs.forEach(function (tab, index) {
			tab.addEventListener('click', function () { activate(tab, true); });
			tab.addEventListener('keydown', function (event) {
				if (event.ctrlKey || event.metaKey || event.altKey) return;
				var next = index;
				if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
				else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
				else if (event.key === 'Home') next = 0;
				else if (event.key === 'End') next = tabs.length - 1;
				else return;
				event.preventDefault();
				activate(tabs[next], true);
				tabs[next].focus();
			});
		});
		var direct = tabs.find(function (tab) { return '#' + tab.getAttribute('aria-controls') === location.hash; });
		activate(direct || tabs[0], false);
		window.addEventListener('hashchange', function () {
			var match = tabs.find(function (tab) { return '#' + tab.getAttribute('aria-controls') === location.hash; });
			if (match) activate(match, stacked);
		});
	});

	var papers = document.querySelector('body.mcl-site .migration-paper');
	var paperBox = papers && papers.parentElement;
	if (paperBox && !paperBox.querySelector('.mcl-years')) {
		var headings = Array.from(paperBox.querySelectorAll(':scope > h3'));
		var nav = document.createElement('div');
		nav.className = 'mcl-years';
		nav.setAttribute('role', 'toolbar');
		nav.setAttribute('aria-label', 'Publication years');
		function showYear(year, button) {
			var current = '';
			Array.from(paperBox.children).forEach(function (node) {
				if (node.matches('h3')) current = node.textContent.trim();
				if (!node.matches('h3') && !node.classList.contains('migration-paper')) return;
				node.hidden = year !== 'All' && current !== year;
			});
			nav.querySelectorAll('button').forEach(function (item) { item.classList.toggle('is-on', item === button); });
		}
		function addYear(label) {
			var button = document.createElement('button');
			button.type = 'button';
			button.textContent = label;
			button.addEventListener('click', function () { showYear(label, button); });
			nav.appendChild(button);
			return button;
		}
		var all = addYear('All');
		headings.forEach(function (heading) {
			heading.id = 'year-' + heading.textContent.trim().replace(/\s+/g, '-');
			addYear(heading.textContent.trim());
		});
		paperBox.insertBefore(nav, paperBox.firstChild);
		showYear('All', all);
		paperBox.querySelectorAll('.migration-paper a').forEach(function (link) {
			if (link.textContent.trim() !== 'Link') return;
			link.textContent = /doi\.org/i.test(link.href) ? 'DOI' : 'Publisher';
		});
	}

	var patentBox = document.querySelector('body.mcl-site[data-cur-uri$="patents.html"] .content-box.mcl-content');
	if (patentBox && !patentBox.querySelector('.mcl-years')) {
		var jumps = document.createElement('div');
		jumps.className = 'mcl-years';
		patentBox.querySelectorAll('h4.h4-tit01').forEach(function (heading) {
			var year = heading.textContent.trim();
			heading.id = 'patent-' + year;
			var link = document.createElement('a');
			link.href = '#patent-' + year;
			link.textContent = year;
			jumps.appendChild(link);
		});
		patentBox.insertBefore(jumps, patentBox.firstChild);
	}

	var research = document.querySelector('#mcl-research-panel-0');
	if (research && research.parentElement && !research.parentElement.querySelector('.mcl-related')) {
		var related = document.createElement('p');
		related.className = 'mcl-band-note mcl-related';
		var relatedLink = document.createElement('a');
		relatedLink.href = mclDemo('/mcl/papers.html');
		relatedLink.textContent = 'View All Publications';
		related.appendChild(relatedLink);
		research.parentElement.insertBefore(related, research.parentElement.querySelector('[role="tablist"]').nextSibling);
	}

	document.querySelectorAll('body.mcl-site h3.h4-tit01').forEach(function (heading) {
		var label = heading.textContent.trim();
		if (label === 'Our Research Interests') heading.hidden = true;
		if (label === 'History') heading.textContent = 'Biography';
	});
	var currentTab = document.getElementById('mcl-tab-current');
	if (currentTab && currentTab.textContent.trim() === 'Current') currentTab.textContent = 'Current Members';
	document.querySelectorAll('#mcl-panel-current .con-box, #mcl-panel-alumni .con-box').forEach(function (box) {
		var roles = box.querySelectorAll('.member-role');
		if (roles.length < 2) return;
		var first = roles[0].textContent.trim();
		var same = Array.prototype.every.call(roles, function (role) { return role.textContent.trim() === first; });
		if (same) Array.prototype.forEach.call(roles, function (role) { role.hidden = true; });
	});
	var department = document.querySelector('#mcl-panel-professor .member-details p');
	if (department && department.textContent.indexOf('50 UNIST-gil') !== -1 && !department.querySelector('br')) {
		var strong = department.querySelector('strong');
		var label = strong ? strong.textContent : '';
		var rest = department.textContent.replace(label, '').replace(/^\s*:?\s*/, '');
		var splitAt = rest.indexOf('50 UNIST-gil');
		if (splitAt > 0) {
			department.textContent = '';
			if (strong) department.appendChild(strong);
			department.appendChild(document.createTextNode(' ' + rest.slice(0, splitAt).replace(/,\s*$/, '')));
			department.appendChild(document.createElement('br'));
			department.appendChild(document.createTextNode(rest.slice(splitAt)));
		}
	}

	var contactForm = document.querySelector('body.mcl-site a[data-mcl-contact="1"]');
	if (contactForm && !contactForm.nextElementSibling) {
		var note = document.createElement('p');
		note.className = 'mcl-contact-note';
		note.textContent = 'The contact form address returns to the laboratory home on the published site. Email reaches the laboratory.';
		contactForm.parentElement.after(note);
	}
});
