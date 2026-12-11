<?php
declare(strict_types=1);

/**
 * Behaviour for the Niltavi theme: folded posts, the compact, card and timeline views,
 * and per-user settings (spacing, thumbnail side, which views show in the toolbar).
 * The look itself lives in the theme (p/themes/Niltavi).
 */
final class NiltaviThemeExtension extends Minz_Extension {
	/** Views that can be hidden from the toolbar. */
	public const VIEWS = ['compact', 'cards', 'timeline', 'paper', 'global', 'reader'];
	private const USER_CSS = 'niltavi-user.css';

	/** @var array{density:string,thumb:string,paper:string,views:list<string>} */
	public array $settings = ['density' => 'comfortable', 'thumb' => 'right', 'paper' => 'excerpt', 'views' => self::VIEWS];

	#[\Override]
	public function init(): void {
		parent::init();
		Minz_View::appendScript($this->getFileUrl('niltavi-theme.js'));
		Minz_View::appendScript($this->getFileUrl('niltavi-paper.js'));
		if ($this->hasFile(self::USER_CSS)) {
			Minz_View::appendStyle($this->getFileUrl(self::USER_CSS, isStatic: false));
		}
	}

	public function zh(): bool {
		return str_starts_with(FreshRSS_Context::userConf()->language, 'zh');
	}

	private function loadSettings(): void {
		$density = $this->getUserConfigurationValue('density');
		$thumb = $this->getUserConfigurationValue('thumb');
		$views = $this->getUserConfigurationValue('views');
		$this->settings = [
			'density' => $density === 'compact' ? 'compact' : 'comfortable',
			'thumb' => $thumb === 'left' ? 'left' : 'right',
			'paper' => $this->getUserConfigurationValue('paper') === 'full' ? 'full' : 'excerpt',
			'views' => is_array($views) ? $this->withNewViews($views) : self::VIEWS,
		];
	}

	/**
	 * Views added after the settings were last saved start out shown.
	 * @param array<mixed> $views
	 * @return list<string>
	 */
	private function withNewViews(array $views): array {
		$known = $this->getUserConfigurationValue('known');
		$known = is_array($known) ? $known : ['compact', 'cards', 'timeline', 'global', 'reader'];
		$shown = array_merge($views, array_diff(self::VIEWS, $known));
		return array_values(array_intersect(self::VIEWS, $shown));
	}

	#[\Override]
	public function handleConfigureAction(): void {
		parent::handleConfigureAction();
		$this->loadSettings();

		if (Minz_Request::isPost()) {
			$this->settings = [
				'density' => Minz_Request::paramString('nt_density') === 'compact' ? 'compact' : 'comfortable',
				'thumb' => Minz_Request::paramString('nt_thumb') === 'left' ? 'left' : 'right',
				'paper' => Minz_Request::paramString('nt_paper') === 'full' ? 'full' : 'excerpt',
				'views' => array_values(array_intersect(self::VIEWS, Minz_Request::paramArrayString('nt_views'))),
			];
			$this->setUserConfiguration($this->settings + ['known' => self::VIEWS]);
			$this->saveFile(self::USER_CSS, $this->buildCss());
			FreshRSS_UserDAO::touch();
			Minz_Request::good(_t('feedback.conf.updated'), [
				'c' => 'extension', 'a' => 'configure', 'params' => ['e' => $this->getName()],
			]);
		}
	}

	/** The settings become a small per-user stylesheet, so pages render right on first paint. */
	private function buildCss(): string {
		$css = '';
		if ($this->settings['density'] === 'compact') {
			$css .= (string)file_get_contents($this->getPath() . '/static/density-compact.css');
		}
		if ($this->settings['thumb'] === 'left') {
			$css .= (string)file_get_contents($this->getPath() . '/static/thumb-left.css');
		}
		if ($this->settings['paper'] === 'full') {
			$css .= "\n:root {\n\t--nt-paper-mode: full;\n}\n";
		}
		$hidden = [];
		foreach (array_diff(self::VIEWS, $this->settings['views']) as $view) {
			$hidden[] = in_array($view, ['global', 'reader'], true)
				? ':root:root:root:root .nav_menu a.btn.view-' . $view
				: ':root:root:root:root .nav_menu a.btn.nt-view-button[data-nt-view="' . $view . '"]';
		}
		if ($hidden !== []) {
			$css .= "\n" . implode(",\n", $hidden) . " {\n\tdisplay: none;\n}\n";
		}
		return $css;
	}
}
