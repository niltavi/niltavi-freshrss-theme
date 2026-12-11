'use strict';

// Buttons that hold only an icon are drawn as squares.
const markIconButtons = (root = document) => {
	root.querySelectorAll('.btn:not(.nt-icon-only, .nt-labelled)').forEach(btn => {
		if (btn.textContent.trim() === '' && btn.querySelector('img, svg')) {
			btn.classList.add('nt-icon-only');
		} else {
			btn.classList.add('nt-labelled');
		}
	});
};

// Two extra ways to show the normal view, kept per browser: a card grid and a timeline.
const VIEWS = ['compact', 'cards', 'timeline', 'paper'];
const VIEW_LABELS = {
	zh: { compact: '紧凑视图', cards: '卡片视图', timeline: '时间线视图', paper: '报纸视图' },
	en: { compact: 'Compact view', cards: 'Card view', timeline: 'Timeline view', paper: 'Newspaper view' },
};
const VIEW_KEY = 'niltavi.view';
const ICON_VERSION = '4';

// Icons for the extension's own buttons live in static/icons, served through ext.php like this script.
const SCRIPT_URL = document.currentScript?.src ?? '';
const extIcon = name => SCRIPT_URL.replace(/niltavi-theme\.js.*$/, `icons%2F${name}.svg&v=${ICON_VERSION}`);

const readView = () => {
	try {
		const view = localStorage.getItem(VIEW_KEY);
		return VIEWS.includes(view) ? view : '';
	} catch {
		return '';
	}
};

const saveView = view => {
	try {
		if (view) {
			localStorage.setItem(VIEW_KEY, view);
		} else {
			localStorage.removeItem(VIEW_KEY);
		}
	} catch {
		// Private mode: the view simply is not remembered.
	}
};

const applyView = view => {
	const root = document.documentElement;
	VIEWS.forEach(name => root.classList.toggle('nt-view-' + name, name === view));
};

function setupViews(stream) {
	const group = document.getElementById('nav_menu_views');
	const normal = group?.querySelector('a.view-normal');
	if (!normal) {
		return;
	}
	const onNormal = stream?.classList.contains('normal') ?? false;
	const labels = VIEW_LABELS[(document.documentElement.lang || '').startsWith('zh') ? 'zh' : 'en'];
	const iconBase = normal.querySelector('img.icon')?.getAttribute('src')?.replace(/view-normal\.svg$/, '') ?? '';
	const buttons = { '': normal };

	let anchor = normal;
	for (const view of VIEWS) {
		const button = document.createElement('a');
		button.className = 'btn nt-icon-only nt-view-button';
		button.href = normal.href;
		button.title = labels[view];
		button.setAttribute('aria-label', labels[view]);
		button.dataset.ntView = view;
		const icon = document.createElement('img');
		icon.className = 'icon';
		icon.alt = '';
		icon.src = extIcon('nt-' + view);
		button.append(icon);
		anchor.after(button);
		anchor = button;
		buttons[view] = button;
	}

	// Reading view comes before the global view.
	const reader = group.querySelector('a.view-reader');
	const global = group.querySelector('a.view-global');
	if (reader && global) {
		global.before(reader);
	}

	// Browsers keep theme icons for 30 days; a version query picks up redrawn ones.
	group.querySelectorAll('img.icon:not([src*="ext.php"])').forEach(img => {
		img.src = img.getAttribute('src').split('?')[0] + '?v=' + ICON_VERSION;
	});

	const markActive = view => {
		Object.entries(buttons).forEach(([name, button]) => button.classList.toggle('active', name === view));
	};

	group.addEventListener('click', event => {
		const button = event.target.closest('a.view-normal, a.nt-view-button');
		if (!button) {
			return;
		}
		const view = button.dataset.ntView || '';
		saveView(view);
		if (onNormal) {
			// Same stream, different layout: no reload needed.
			event.preventDefault();
			applyView(view);
			markActive(view);
		}
	});

	if (onNormal) {
		// A view turned off in the extension settings is hidden by its stylesheet: fall back to the list.
		let view = readView();
		if (view && buttons[view] && getComputedStyle(buttons[view]).display === 'none') {
			view = '';
		}
		applyView(view);
		markActive(view);
	}
}

// Phones get a bottom tab bar: home, subscriptions, favourites, settings. CSS shows it below 841px.
const TAB_LABELS = {
	zh: { home: '首页', feeds: '订阅', starred: '收藏', settings: '设置', menu: '全部设置' },
	en: { home: 'Home', feeds: 'Feeds', starred: 'Starred', settings: 'Settings', menu: 'All settings' },
};

function setupTabbar() {
	const logo = document.querySelector('.header .item.title a[href]');
	const anyIcon = document.querySelector('img.icon[src*="/icons/"]');
	if (!logo || !anyIcon || !document.querySelector('#global, .post')) {
		return;
	}
	const home = new URL(logo.getAttribute('href'), location.href);
	const iconBase = new URL(anyIcon.getAttribute('src'), location.href).href.replace(/[^/]+$/, '');
	const labels = TAB_LABELS[(document.documentElement.lang || '').startsWith('zh') ? 'zh' : 'en'];
	const params = new URLSearchParams(location.search);
	const controller = params.get('c') || 'index';
	const onIndex = controller === 'index';
	const current = !onIndex ? 'settings' : params.get('get') === 's' ? 'starred' : 'home';
	const link = (query) => {
		const url = new URL(home);
		url.search = query;
		return url.href;
	};

	const tabs = [
		{ key: 'home', href: home.href, icon: 'all.svg' },
		{ key: 'feeds', href: onIndex ? '#' : home.href, icon: 'category.svg' },
		{ key: 'starred', href: link('?get=s'), icon: 'starred.svg' },
		{ key: 'settings', href: link('?c=configure&a=display'), icon: 'configure.svg' },
	];

	// Settings pages: label the phone-only menu button so it reads as a menu.
	const settingsToggle = document.querySelector('.nav_menu.nav_mobile #nav_menu_toggle_aside .btn');
	if (settingsToggle && !settingsToggle.classList.contains('nt-settings-menu')) {
		settingsToggle.classList.add('nt-settings-menu');
		settingsToggle.classList.remove('nt-icon-only');
		settingsToggle.append(document.createTextNode(labels.menu));
	}

	const bar = document.createElement('nav');
	bar.className = 'nt-tabbar';
	bar.setAttribute('aria-label', labels.home);
	for (const tab of tabs) {
		const a = document.createElement('a');
		a.href = tab.href;
		a.dataset.ntTab = tab.key;
		if (tab.key === current) {
			a.classList.add('active');
			a.setAttribute('aria-current', 'page');
		}
		const icon = document.createElement('span');
		icon.className = 'nt-tab-icon';
		icon.setAttribute('aria-hidden', 'true');
		icon.style.setProperty('--nt-tab-icon', `url("${iconBase}${tab.icon}")`);
		a.append(icon, document.createTextNode(labels[tab.key]));
		bar.append(a);
	}
	bar.addEventListener('click', event => {
		const a = event.target.closest('a[data-nt-tab]');
		const toggle = document.querySelector('#nav_menu_toggle_aside button, #nav_menu_toggle_aside .btn');
		const aside = document.getElementById('aside_feed');
		if (!a || !onIndex || !toggle || !aside) {
			return;
		}
		const open = aside.classList.contains('visible');
		// Subscriptions opens the drawer; any other tab first closes it.
		if (a.dataset.ntTab === 'feeds' ? !open : open && a.dataset.ntTab === current) {
			event.preventDefault();
			toggle.click();
		} else if (a.dataset.ntTab === 'feeds') {
			event.preventDefault();
		}
	});
	document.body.append(bar);
	document.documentElement.classList.add('nt-has-tabbar');

	// While the subscriptions drawer is open, its tab is the current one.
	const aside = document.getElementById('aside_feed');
	if (onIndex && aside) {
		const sync = () => {
			const open = aside.classList.contains('visible') && matchMedia('(max-width: 840px)').matches;
			bar.querySelectorAll('a').forEach(a => a.classList.toggle('active', open ? a.dataset.ntTab === 'feeds' : a.dataset.ntTab === current));
		};
		new MutationObserver(sync).observe(aside, { attributes: true, attributeFilter: ['class'] });
		sync();
	}
}

// Phones: the toolbar keeps filters and mark-read; views, sort and refresh fold behind a button.
const MORE_LABELS = { zh: '更多', en: 'More' };

function setupMore() {
	const nav = document.querySelector('#global > .nav_menu, .nav_menu:not(.nav_mobile)');
	const views = nav?.querySelector('#nav_menu_views');
	if (!nav || !views || nav.querySelector('.nt-more')) {
		return;
	}
	const anyIcon = nav.querySelector('img.icon[src*="/icons/"]');
	const label = MORE_LABELS[(document.documentElement.lang || '').startsWith('zh') ? 'zh' : 'en'];
	const button = document.createElement('button');
	button.type = 'button';
	button.className = 'btn nt-icon-only nt-more';
	button.title = label;
	button.setAttribute('aria-label', label);
	button.setAttribute('aria-expanded', 'false');
	const icon = document.createElement('img');
	icon.className = 'icon';
	icon.alt = '';
	icon.src = extIcon('nt-more');
	button.append(icon);
	button.addEventListener('click', () => {
		const open = nav.classList.toggle('nt-more-open');
		button.setAttribute('aria-expanded', String(open));
	});
	nav.append(button);
	nav.classList.add('nt-has-more');
}

// Feeds without an icon get FreshRSS's grey globe; swap it for the theme's feed mark.
function replaceDefaultFavicons() {
	const anyIcon = document.querySelector('img.icon[src*="/themes/"]');
	if (!anyIcon) {
		return;
	}
	const themeIcons = new URL(anyIcon.getAttribute('src'), location.href).href.replace(/[^/]+$/, '');
	const fallback = themeIcons + 'nt-feed.svg';
	const defaultUrl = new URL('../../icons/default_favicon.ico', themeIcons).href;
	const size = 16;
	const pixels = img => {
		const canvas = document.createElement('canvas');
		canvas.width = canvas.height = size;
		const ctx = canvas.getContext('2d', { willReadFrequently: true });
		ctx.drawImage(img, 0, 0, size, size);
		return ctx.getImageData(0, 0, size, size).data;
	};
	const same = (a, b) => {
		let diff = 0;
		for (let i = 0; i < a.length; i += 4) {
			diff += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]);
		}
		return diff / (a.length / 4) < 12;
	};
	const reference = new Image();
	reference.onload = () => {
		let ref;
		try {
			ref = pixels(reference);
		} catch {
			return;
		}
		const verdict = new Map();
		const check = img => {
			const src = img.getAttribute('src') || '';
			if (img.dataset.ntFav || !src || src.endsWith('nt-feed.svg')) {
				return;
			}
			const apply = isDefault => {
				img.dataset.ntFav = '1';
				if (isDefault) {
					img.classList.add('nt-favicon-default');
					img.src = fallback;
				}
			};
			if (verdict.has(src)) {
				apply(verdict.get(src));
				return;
			}
			const test = () => {
				let result = false;
				try {
					result = img.naturalWidth > 0 && same(pixels(img), ref);
				} catch {
					result = false;
				}
				verdict.set(src, result);
				apply(result);
				document.querySelectorAll('img.favicon:not([data-nt-fav])').forEach(other => {
					if (other.getAttribute('src') === src) {
						other.dataset.ntFav = '1';
						if (result) {
							other.classList.add('nt-favicon-default');
							other.src = fallback;
						}
					}
				});
			};
			if (img.complete && img.naturalWidth) {
				test();
			} else {
				img.addEventListener('load', test, { once: true });
			}
		};
		const scan = root => root.querySelectorAll?.('img.favicon').forEach(check);
		scan(document);
		new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
			if (node.nodeType === 1) {
				if (node.matches('img.favicon')) {
					check(node);
				}
				scan(node);
			}
		}))).observe(document.body, { childList: true, subtree: true });
	};
	reference.src = defaultUrl;
}

const start = () => {
	markIconButtons();
	const stream = document.getElementById('stream');
	if (document.documentElement.classList.contains('theme_Niltavi')) {
		setupViews(stream);
		setupTabbar();
		setupMore();
		replaceDefaultFavicons();
	}
	if (!stream || !stream.classList.contains('normal')) {
		return;
	}

	const textSelector = ':scope > .flux_content > .content > .text';
	const placeholder = /\/themes\/icons\/grey\.gif$/;
	const excerptLength = 280;

	const imageSource = img => img.dataset.original || (placeholder.test(img.src) ? '' : img.getAttribute('src')) || '';

	// The excerpt keeps the article's links, so a link in a folded post opens the link, not the post.
	const BLOCKS = /^(P|DIV|LI|BLOCKQUOTE|H[1-6]|PRE|TR|TD|TH|FIGCAPTION|SECTION|ARTICLE|UL|OL|TABLE|BR)$/;
	function excerptNodes(root) {
		const nodes = [];
		let length = 0;
		let lastBlock = null;
		let pendingSpace = false;
		const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
		for (let node = walker.nextNode(); node && length < excerptLength; node = walker.nextNode()) {
			let block = node.parentElement;
			while (block && block !== root && !BLOCKS.test(block.tagName)) {
				block = block.parentElement;
			}
			let piece = node.textContent.replace(/\s+/g, ' ');
			if (block !== lastBlock && length > 0) {
				pendingSpace = true;
			}
			lastBlock = block;
			if (piece.trim() === '') {
				pendingSpace = pendingSpace || piece.length > 0;
				continue;
			}
			if (pendingSpace && length > 0 && !/^\s/.test(piece)) {
				piece = ' ' + piece;
			}
			pendingSpace = false;
			if (length === 0) {
				piece = piece.trimStart();
			}
			if (length + piece.length > excerptLength) {
				piece = piece.slice(0, excerptLength - length) + '…';
			}
			length += piece.length;
			const link = node.parentElement?.closest('a[href]');
			const href = link?.getAttribute('href') ?? '';
			if (link && root.contains(link) && /^(https?:|mailto:|\/|\.)/i.test(href)) {
				const previous = nodes[nodes.length - 1];
				if (previous?.nodeType === 1 && previous.dataset.ntSource === href) {
					previous.textContent += piece;
					continue;
				}
				const a = document.createElement('a');
				a.href = link.href;
				a.target = '_blank';
				a.rel = 'noreferrer';
				a.dataset.ntSource = href;
				a.textContent = piece;
				nodes.push(a);
			} else {
				nodes.push(document.createTextNode(piece));
			}
		}
		return nodes;
	}

	// A folded post shows one cover image and a short excerpt; the full article stays untouched underneath.
	function fold(flux) {
		const text = flux.querySelector(textSelector);
		if (!text || text.dataset.ntFolded) {
			return;
		}
		text.dataset.ntFolded = '1';
		shortenTime(flux);

		const first = [...text.querySelectorAll('img:not(.nt-cover)')].find(img => {
			const width = Number(img.getAttribute('width')) || 0;
			const height = Number(img.getAttribute('height')) || 0;
			return imageSource(img) !== '' && (width === 0 || width >= 120) && (height === 0 || height >= 80);
		});
		// Buttons and status lines other extensions put in the article are not part of the excerpt.
		const copy = text.cloneNode(true);
		copy.querySelectorAll('[data-niltavi-control], button, script, style').forEach(node => node.remove());
		const words = copy.textContent.replace(/\s+/g, ' ').trim();
		if (!first && words === '') {
			return;
		}

		const parts = [];
		if (words !== '') {
			const excerpt = document.createElement('p');
			excerpt.className = 'nt-excerpt';
			excerpt.append(...excerptNodes(copy));
			parts.push(excerpt);
		}
		if (first) {
			// The card view shows the same image across the top of the card.
			const cardCover = document.createElement('img');
			cardCover.className = 'nt-card-cover';
			cardCover.alt = '';
			cardCover.loading = 'lazy';
			cardCover.referrerPolicy = 'no-referrer';
			cardCover.src = imageSource(first);
			cardCover.addEventListener('error', () => cardCover.remove(), { once: true });
			flux.prepend(cardCover);

			const cover = document.createElement('img');
			cover.className = 'nt-cover';
			cover.alt = '';
			cover.loading = 'lazy';
			cover.referrerPolicy = 'no-referrer';
			cover.src = imageSource(first);
			cover.addEventListener('error', () => cover.remove(), { once: true });
			parts.unshift(cover);
		}
		const preview = document.createElement('div');
		preview.className = 'nt-preview';
		preview.append(...parts);
		text.before(preview);
	}

	// The day pill already carries the date, so today's posts only show the time.
	const today = new Date().toDateString();
	function shortenTime(flux) {
		const time = flux.querySelector('.bottom > .item.date time');
		const date = time ? new Date(time.dateTime) : null;
		if (!date || Number.isNaN(date.getTime())) {
			return;
		}
		time.title = time.textContent;
		flux.dataset.ntTime = new Intl.DateTimeFormat(document.documentElement.lang || undefined, { hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
		const website = flux.querySelector('.flux_header > .item.website');
		if (website) {
			website.dataset.ntTime = date.toDateString() === today
				? flux.dataset.ntTime
				: new Intl.DateTimeFormat(document.documentElement.lang || undefined, { month: 'short', day: 'numeric' }).format(date);
		}
		const options = date.toDateString() === today
			? { hour: '2-digit', minute: '2-digit', hour12: false }
			: { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false };
		time.textContent = new Intl.DateTimeFormat(document.documentElement.lang || undefined, options).format(date);
	}

	const foldAll = root => root.querySelectorAll(':scope > .flux').forEach(fold);
	foldAll(stream);
	// Card view is a masonry: each item spans as many 4px rows as its height plus one column gap.
	const ROW = 4;
	const sizer = new ResizeObserver(entries => {
		if (!document.documentElement.classList.contains('nt-view-cards')) {
			return;
		}
		const gap = parseFloat(getComputedStyle(stream).columnGap) || 0;
		entries.forEach(entry => {
			const style = getComputedStyle(entry.target);
			const height = entry.target.getBoundingClientRect().height + (parseFloat(style.marginTop) || 0) + (parseFloat(style.marginBottom) || 0);
			entry.target.style.setProperty('--nt-span', String(Math.max(1, Math.ceil((height + gap) / ROW))));
		});
	});
	const watched = new WeakSet();
	const watchAll = () => [...stream.children].forEach(child => {
		if (!watched.has(child)) {
			watched.add(child);
			sizer.observe(child);
		}
	});
	watchAll();
	// Switching into the card view re-measures everything.
	new MutationObserver(() => {
		if (document.documentElement.classList.contains('nt-view-cards')) {
			[...stream.children].forEach(child => {
				sizer.unobserve(child);
				sizer.observe(child);
			});
		}
	}).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

	new MutationObserver(() => {
		foldAll(stream);
		watchAll();
	}).observe(stream, { childList: true });

	// Clicking the folded body opens the post, same as clicking its title.
	stream.addEventListener('click', event => {
		const body = event.target.closest('.flux:not(.active) > .flux_content > .content');
		if (!body || event.target.closest('a, button, .dropdown')) {
			return;
		}
		body.closest('.flux').querySelector('.flux_header .item.titleAuthorSummaryDate')?.click();
	});
};

// A plain click on a post's title opens the original article instead of folding the post.
// FreshRSS toggles on mouseup and blocks the link on click; both are caught first here.
const titleLink = event => event.button === 0 && event.target.closest('.flux .flux_header a.item-element.title');

document.addEventListener('mouseup', event => {
	if (titleLink(event)) {
		event.stopPropagation();
	}
}, true);

document.addEventListener('click', event => {
	const link = titleLink(event);
	if (!link) {
		return;
	}
	event.stopPropagation();
	/* global context, mark_read */
	if (typeof context !== 'undefined' && context.auto_mark_site && typeof mark_read === 'function') {
		mark_read(link.closest('.flux'), true, false);
	}
}, true);

// The script is loaded async, so the stream may not be parsed yet.
if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', start, { once: true });
} else {
	start();
}
