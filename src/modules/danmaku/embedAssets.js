export const legacyEmbedCss = `
  * { -webkit-user-select: none; user-select: none; }
  input, textarea, [contenteditable]:not([contenteditable="false"]), [contenteditable]:not([contenteditable="false"]) * { -webkit-user-select: text; user-select: text; }
  html, body, #root {
    background: #1b1e2a !important;
  }
  .connectionPanel,
  .extraInfoState,
  .bottomInfoDock,
  .simpleSkinGrid > button:nth-child(n + 14),
  .cssBox {
    display: none !important;
  }

  .simpleCard:has(.windowTools) {
    display: none !important;
  }

  .simpleHeader {
    display: none !important;
  }

  .simpleTopActions .simpleStatus,
  .brandOnlineMetric,
  .brandDonateButton {
    display: none !important;
  }

  .simpleControlRoot {
    padding-top: 16px !important;
  }

  .simpleCaptureGrid {
    grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
    gap: 6px !important;
  }

  .simpleCaptureGrid button {
    min-height: 58px !important;
    padding: 7px !important;
  }

  .textStyleOutlineWidth {
    grid-column: 1 / -1;
    grid-template-columns: minmax(0, 1fr) 90px;
    align-items: center;
  }

  .textStyleToggles {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .simpleControlRoot {
    --embed-accent: #9887ff;
    --embed-accent-soft: #d4cdff;
    --embed-accent-deep: #41386b;
    --embed-black: #10121a;
    --embed-panel: #1b1e2a;
    --embed-surface: #242837;
    --embed-border: #353949;
    --embed-muted: #adb3c8;
    --app-accent: #9887ff;
    --app-gold: #bdb2ff;
    --app-text: #f2f3fc;
    --app-muted: #adb3c8;
    --app-panel-bg: #1b1e2a;
    --app-panel-border: #353949;
    --scrollbar-thumb: #41386b;
    --scrollbar-thumb-hover: #9887ff;
    color: #f2f3fc !important;
    background: var(--embed-panel) !important;
  }

  .simpleControlRoot,
  .simpleControlRoot * {
    scrollbar-color: var(--embed-accent-deep) var(--embed-black);
  }

  .simpleControlRoot .simpleCard,
  .simpleControlRoot .simpleHero,
  .simpleControlRoot .simpleLayout,
  .simpleControlRoot .simpleStatus,
  .simpleControlRoot .simpleCapturePanel,
  .simpleControlRoot .advancedBox,
  .simpleControlRoot .cssBox,
  .simpleControlRoot .textStylesPanel {
    border-color: var(--embed-border) !important;
    color: #f2f3fc !important;
    background: var(--embed-panel) !important;
    box-shadow: 0 14px 30px rgba(0, 0, 0, .22) !important;
  }

  .simpleControlRoot .simpleCardTitle > span,
  .simpleControlRoot .simpleHero > span,
  .simpleControlRoot .simpleSectionIcon {
    color: #21160b !important;
    background: linear-gradient(145deg, #9887ff, #bdb2ff) !important;
  }

  .simpleControlRoot h1,
  .simpleControlRoot h2,
  .simpleControlRoot h3,
  .simpleControlRoot h4,
  .simpleControlRoot strong,
  .simpleControlRoot b {
    color: #f2f3fc !important;
  }

  .simpleControlRoot p,
  .simpleControlRoot small,
  .simpleControlRoot label,
  .simpleControlRoot .muted,
  .simpleControlRoot .simpleStatus {
    color: var(--embed-muted) !important;
  }

  .simpleControlRoot button:where(:not(.heartbeatBadgeHelp)),
  .simpleControlRoot select,
  .simpleControlRoot input[type="text"],
  .simpleControlRoot input[type="number"],
  .simpleControlRoot input[type="search"],
  .simpleControlRoot textarea {
    border-color: var(--embed-border) !important;
    color: #f2f3fc !important;
    background: var(--embed-surface) !important;
  }

  .simpleControlRoot button:where(:not(.heartbeatBadgeHelp)) {
    color: #f6eee5 !important;
    background: #251b15 !important;
  }

  .simpleControlRoot button:where(:not(.heartbeatBadgeHelp)):hover,
  .simpleControlRoot button:where(:not(.heartbeatBadgeHelp)):active {
    color: #fff2e4 !important;
    background: #3a2414 !important;
  }

  .simpleControlRoot button:where(:not(.heartbeatBadgeHelp)):hover,
  .simpleControlRoot button:where(:not(.heartbeatBadgeHelp)):focus-visible,
  .simpleControlRoot select:focus,
  .simpleControlRoot input:focus {
    border-color: var(--embed-accent) !important;
    box-shadow: 0 0 0 3px rgba(152, 135, 255, .18) !important;
  }

  .simpleControlRoot button.active,
  .simpleControlRoot button[aria-pressed="true"],
  .simpleControlRoot button[data-selected="true"],
  .simpleControlRoot .is-active,
  .simpleControlRoot .is-selected {
    border-color: var(--embed-accent) !important;
    color: var(--embed-accent-soft) !important;
    background: var(--embed-accent-deep) !important;
  }

  .simpleControlRoot input[type="range"] {
    accent-color: var(--embed-accent) !important;
  }

  .simpleControlRoot input[type="range"]::-webkit-slider-runnable-track {
    background: #4a4b4f !important;
  }

  .simpleControlRoot input[type="range"]::-webkit-slider-thumb {
    background: var(--embed-accent) !important;
  }

  .simpleControlRoot .simpleSkinGrid button,
  .simpleControlRoot .simpleCaptureGrid button,
  .simpleControlRoot .durationToggle,
  .simpleControlRoot .themeElementTabs button,
  .simpleControlRoot .themePresetRow button,
  .simpleControlRoot .themeVariantTabs button {
    border-color: var(--embed-border) !important;
    color: #e8e8e9 !important;
    background: var(--embed-surface) !important;
  }

  .simpleControlRoot .simpleSkinGrid button:hover,
  .simpleControlRoot .simpleSkinGrid button.selected,
  .simpleControlRoot .simpleCaptureGrid button:hover,
  .simpleControlRoot .simpleCaptureGrid button.selected,
  .simpleControlRoot .durationToggle.selected,
  .simpleControlRoot .themeElementTabs button.selected,
  .simpleControlRoot .themePresetRow button.selected,
  .simpleControlRoot .themeVariantTabs button.selected {
    border-color: var(--embed-accent) !important;
    color: var(--embed-accent-soft) !important;
    background: var(--embed-accent-deep) !important;
  }

  .simpleControlRoot input[type="checkbox"],
  .simpleControlRoot input[type="radio"] {
    accent-color: var(--embed-accent) !important;
  }

  .simpleControlRoot .themeStudio,
  .simpleControlRoot .themeEditorSection,
  .simpleControlRoot .themeSubPanel,
  .simpleControlRoot .themeStudioRange,
  .simpleControlRoot .themeMaterialPanel,
  .simpleControlRoot .textStylesPanel,
  .simpleControlRoot .textStyleEditor,
  .simpleControlRoot .simpleSlider,
  .simpleControlRoot .durationToggle,
  .simpleControlRoot .themeUploadButton {
    border-color: var(--embed-border) !important;
    color: #f2f3fc !important;
    background: var(--embed-panel) !important;
  }

  .simpleControlRoot .themeStudio h1,
  .simpleControlRoot .themeStudio h2,
  .simpleControlRoot .themeStudio h3,
  .simpleControlRoot .themeEditorSection h1,
  .simpleControlRoot .themeEditorSection h2,
  .simpleControlRoot .themeEditorSection h3,
  .simpleControlRoot .themeSubPanel h1,
  .simpleControlRoot .themeSubPanel h2,
  .simpleControlRoot .themeSubPanel h3,
  .simpleControlRoot .textStylesPanel h1,
  .simpleControlRoot .textStylesPanel h2,
  .simpleControlRoot .textStylesPanel h3,
  .simpleControlRoot .textStyleEditor > summary {
    color: #f2f3fc !important;
  }

  .simpleControlRoot .themeStudio button,
  .simpleControlRoot .themeEditorSection button,
  .simpleControlRoot .themeSubPanel button,
  .simpleControlRoot .themeMaterialPanel button,
  .simpleControlRoot .textStylesPanel button,
  .simpleControlRoot .themeUploadButton {
    border-color: var(--embed-border) !important;
    color: #f6eee5 !important;
    background: var(--embed-surface) !important;
  }

  .simpleControlRoot .themeStudio button:hover,
  .simpleControlRoot .themeEditorSection button:hover,
  .simpleControlRoot .themeSubPanel button:hover,
  .simpleControlRoot .themeMaterialPanel button:hover,
  .simpleControlRoot .textStylesPanel button:hover,
  .simpleControlRoot .themeUploadButton:hover,
  .simpleControlRoot .themeStudio button.selected,
  .simpleControlRoot .themeEditorSection button.selected,
  .simpleControlRoot .themeSubPanel button.selected,
  .simpleControlRoot .themeMaterialPanel button.selected,
  .simpleControlRoot .textStylesPanel button.selected {
    border-color: var(--embed-accent) !important;
    color: var(--embed-accent-soft) !important;
    background: var(--embed-accent-deep) !important;
  }

  .simpleControlRoot .themeStudio input[type="range"],
  .simpleControlRoot .themeEditorSection input[type="range"],
  .simpleControlRoot .themeSubPanel input[type="range"],
  .simpleControlRoot .themeMaterialPanel input[type="range"],
  .simpleControlRoot .textStylesPanel input[type="range"],
  .simpleControlRoot .simpleSlider input[type="range"] {
    accent-color: var(--embed-accent) !important;
  }

  .simpleControlRoot .themeStudioPage,
  .simpleControlRoot .themeStudioPageHeader,
  .simpleControlRoot .themeStudioToolbar,
  .simpleControlRoot .themeStudioThemeBar,
  .simpleControlRoot .themePreviewSection,
  .simpleControlRoot .themePreviewStage,
  .simpleControlRoot .themeStudioMeta,
  .simpleControlRoot .themeStudioEmpty,
  .simpleControlRoot .themeAssetList,
  .simpleControlRoot .themeOpacityPanel {
    border-color: var(--embed-border) !important;
    color: #f2f3fc !important;
    background: var(--embed-panel) !important;
  }

  .simpleControlRoot .themeStudioPage h1,
  .simpleControlRoot .themeStudioPage h2,
  .simpleControlRoot .themeStudioPage h3,
  .simpleControlRoot .themeStudioPage h4,
  .simpleControlRoot .themeStudioPage strong,
  .simpleControlRoot .themeStudioPage b,
  .simpleControlRoot .themeStudioPage button,
  .simpleControlRoot .themeStudioPage label,
  .simpleControlRoot .themeStudioPage span,
  .simpleControlRoot .themeStudioPage em {
    color: #f2f3fc !important;
  }

  .simpleControlRoot .themeStudioPage p,
  .simpleControlRoot .themeStudioPage small,
  .simpleControlRoot .themeStudioPage .muted {
    color: var(--embed-muted) !important;
  }

  .simpleControlRoot .themeStudioPage button,
  .simpleControlRoot .themeStudioPage input,
  .simpleControlRoot .themeStudioPage select,
  .simpleControlRoot .themeStudioPage textarea {
    border-color: var(--embed-border) !important;
    background: var(--embed-surface) !important;
  }

  .simpleControlRoot .themeStudioPage button:hover,
  .simpleControlRoot .themeStudioPage button:focus-visible,
  .simpleControlRoot .themeStudioPage button.selected,
  .simpleControlRoot .themeStudioPage button[aria-pressed="true"],
  .simpleControlRoot .themeStudioPage .selected,
  .simpleControlRoot .themeStudioPage .is-selected {
    border-color: var(--embed-accent) !important;
    color: var(--embed-accent-soft) !important;
    background: var(--embed-accent-deep) !important;
  }

  .simpleControlRoot .themeStudioPage input[type="range"] {
    accent-color: var(--embed-accent) !important;
  }

  .simpleControlRoot .themeStudioPage input[type="range"]::-webkit-slider-runnable-track {
    background: #4a4b4f !important;
  }

  .simpleControlRoot .themeStudioPage input[type="range"]::-webkit-slider-thumb {
    background: var(--embed-accent) !important;
  }

  .simpleControlRoot .themeStudioPage svg {
    color: var(--embed-accent) !important;
  }

  .simpleControlRoot svg {
    color: var(--embed-accent) !important;
  }

  .simpleControlRoot .layoutFineTuning,
  .simpleControlRoot .appearanceFineTuning,
  .simpleControlRoot .themeLayoutPanel,
  .simpleControlRoot .themeDetailsPanel,
  .simpleControlRoot .controlScaleField,
  .simpleControlRoot .fontSystemGroup,
  .simpleControlRoot .tierEditor,
  .simpleControlRoot .advancedStack .panel,
  .simpleControlRoot .tierFields,
  .simpleControlRoot .specialRow,
  .simpleControlRoot .rawItem,
  .simpleControlRoot .cssEditor,
  .simpleControlRoot .extraInfoState,
  .simpleControlRoot .browserCaptureLabel {
    border-color: var(--embed-border) !important;
    color: #f2f3fc !important;
    background: var(--embed-panel) !important;
  }

  .simpleControlRoot .layoutFineTuning > summary,
  .simpleControlRoot .appearanceFineTuning > summary,
  .simpleControlRoot .themeLayoutPanel > summary,
  .simpleControlRoot .fontSystemGroup > summary,
  .simpleControlRoot .tierHeader,
  .simpleControlRoot .controlScaleField b,
  .simpleControlRoot .controlScaleField em,
  .simpleControlRoot .browserCaptureLabel em,
  .simpleControlRoot .extraInfoState {
    color: #f2f3fc !important;
  }

  .simpleControlRoot .layoutFineTuning > summary::after,
  .simpleControlRoot .appearanceFineTuning > summary::after,
  .simpleControlRoot .themeLayoutPanel > summary::after,
  .simpleControlRoot .fontSystemGroup > summary::after,
  .simpleControlRoot .tierHeader::after,
  .simpleControlRoot .tierLevel,
  .simpleControlRoot .controlScaleField em,
  .simpleControlRoot .extraInfoState svg,
  .simpleControlRoot .browserCaptureLabel em.isOnline {
    color: var(--embed-accent) !important;
  }

  .simpleControlRoot .extraInfoState.state-busy,
  .simpleControlRoot .extraInfoRetry,
  .simpleControlRoot .captureTypeToggle.isOpen,
  .simpleControlRoot .captureTypeChip.isActive,
  .simpleControlRoot .simpleStatus.state-online,
  .simpleControlRoot .browserCaptureLabel em.isOnline {
    border-color: var(--embed-accent) !important;
    background: var(--embed-accent-deep) !important;
  }

  .simpleControlRoot .visualRange {
    accent-color: var(--embed-accent) !important;
  }

  .simpleControlRoot .visualRange::-webkit-slider-runnable-track,
  .simpleControlRoot .visualRange::-moz-range-track {
    background: linear-gradient(90deg, var(--embed-accent), #bdb2ff) !important;
  }

  .simpleControlRoot .visualRange::-webkit-slider-thumb,
  .simpleControlRoot .visualRange::-moz-range-thumb {
    border-color: #fff0dd !important;
    background: var(--embed-accent) !important;
    box-shadow: 0 0 18px rgba(152, 135, 255, .38), 0 6px 14px rgba(0, 0, 0, .32) !important;
  }

  .simpleControlRoot .simpleCardTitle > span,
  .simpleControlRoot .simpleHero > span,
  .simpleControlRoot .themeStudioPageTitle > span,
  .simpleControlRoot .themeStudio > summary > span,
  .simpleControlRoot .textStylesPanel > summary > span,
  .simpleControlRoot .themeStudioThemeBar button b {
    color: #21160b !important;
    background: linear-gradient(145deg, var(--embed-accent), #bdb2ff) !important;
  }

  .simpleControlRoot .layoutFineTuning[open] > summary,
  .simpleControlRoot .appearanceFineTuning[open] > summary,
  .simpleControlRoot .themeLayoutPanel[open] > summary,
  .simpleControlRoot .fontSystemGroup[open] > summary,
  .simpleControlRoot .tierEditor[open] .tierHeader {
    border-color: var(--embed-accent) !important;
    background: rgba(152, 135, 255, .12) !important;
  }

  .simpleControlRoot .simpleCardTitle > span,
  .simpleControlRoot .simpleCardTitle svg,
  .simpleControlRoot .simpleSectionIcon {
    color: #21160b !important;
    background: linear-gradient(145deg, var(--embed-accent), #bdb2ff) !important;
  }

  .simpleControlRoot .advancedBox > summary::after,
  .simpleControlRoot .cssBox > summary::after,
  .simpleControlRoot .textStylesPanel > summary::after,
  .simpleControlRoot .textStyleEditor > summary::after,
  .simpleControlRoot .layoutFineTuning > summary::after,
  .simpleControlRoot .appearanceFineTuning > summary::after,
  .simpleControlRoot .themeLayoutPanel > summary::after,
  .simpleControlRoot .themeSubPanel > summary::after,
  .simpleControlRoot .themeEditorSection > summary::after,
  .simpleControlRoot .fontSystemGroup summary::after,
  .simpleControlRoot .tierHeader::after {
    color: var(--embed-accent) !important;
  }

  .simpleControlRoot .simpleSlider em,
  .simpleControlRoot .controlScaleField em,
  .simpleControlRoot .visualNumber,
  .simpleControlRoot .tierLevel,
  .simpleControlRoot .statusText b,
  .simpleControlRoot .captureTypeToggle em,
  .simpleControlRoot .themeStudioRange em,
  .simpleControlRoot .themePreviewHeader > span,
  .simpleControlRoot .themeEditorSection[open] > summary span,
  .simpleControlRoot .themeStudioEmpty svg,
  .simpleControlRoot .browserCaptureLabel em.isOnline {
    color: var(--embed-accent) !important;
  }

  .simpleControlRoot .segmented .selected,
  .simpleControlRoot .skinGrid .selected,
  .simpleControlRoot .fontChip.selected,
  .simpleControlRoot .captureTypeChip.isActive,
  .simpleControlRoot .themeStudioPage button.selected,
  .simpleControlRoot .themeStudioPage button[aria-pressed="true"],
  .simpleControlRoot .themeStudioPage .selected,
  .simpleControlRoot .themeStudioPage .is-selected {
    border-color: var(--embed-accent) !important;
    color: var(--embed-accent-soft) !important;
    background: var(--embed-accent-deep) !important;
  }

  .simpleControlRoot .visualRange::-webkit-slider-runnable-track,
  .simpleControlRoot .visualRange::-moz-range-track,
  .simpleControlRoot input[type="range"]::-webkit-slider-runnable-track {
    background: linear-gradient(90deg, var(--embed-accent), #bdb2ff) !important;
  }

  .simpleControlRoot .visualRange::-webkit-slider-thumb,
  .simpleControlRoot .visualRange::-moz-range-thumb,
  .simpleControlRoot input[type="range"]::-webkit-slider-thumb {
    border-color: #fff0dd !important;
    background: var(--embed-accent) !important;
    box-shadow: 0 0 14px rgba(152, 135, 255, .34), 0 5px 12px rgba(0, 0, 0, .32) !important;
  }

  .simpleControlRoot .switchLine {
    pointer-events: none;
  }

  .simpleControlRoot .switchLine input[type="checkbox"] {
    pointer-events: auto;
  }
`;
