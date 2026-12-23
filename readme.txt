=== WPML x Etch ===
Contributors: zerosense
Tags: wpml, multilingual, etch, gutenberg, translation
Requires at least: 6.5
Tested up to: 6.9.4
Requires PHP: 8.1
Stable tag: 1.2.12
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Makes Etch page builder fully compatible with WPML multilingual sites.

== Description ==

WPML x Etch bridges Etch and WPML so that templates, components, and page content translate correctly across languages.

Without this plugin, WPML does not see Etch content — templates break, components are invisible to the translation editor, and the builder shows the wrong language.

**What it does:**

* Registers all Etch content (text, components, props) as translatable in WPML.
* Provides an in-builder translation panel with per-language status for every page, template, component, and JSON loop.
* Opens WPML's Advanced Translation Editor directly from the panel — right context, right page, no menus.
* Includes a ready-made Language Switcher component powered by an Etch JSON loop.
* Keeps translation jobs and string packages in sync when content changes.
* Filters non-translatable expressions ({variables}, {{prop JSON}}, dot-notation refs) from translation jobs automatically.
* Verifies job freshness at read time to show accurate status even when WPML's internal flags are stale.

== Requirements ==

* WordPress 6.5+
* PHP 8.1+
* Etch Builder (active)
* WPML Multilingual CMS (active)

== Installation ==

1. Upload to `/wp-content/plugins/wpml-x-etch`.
2. Activate.
3. Ensure Etch and WPML are both active.

Recommended: install before creating translation jobs. If WPML jobs are already stuck "In Progress" from prior attempts without the plugin, cancel them in WPML Translation Management and re-send.

== Frequently Asked Questions ==

= Do I need both Etch and WPML active? =
Yes. The plugin deactivates gracefully if either is missing.

= Will this work with the free version of WPML? =
No. You need WPML Multilingual CMS with the Advanced Translation Editor (ATE).

= My translations show "In Progress" but never complete =
This happens when translations were started without the plugin. Cancel stuck jobs in WPML Translation Management and re-send.

= Does this support other page builders? =
No. Built specifically for Etch.

= What does AI translation send to Anthropic / OpenAI? =
AI translation is opt-in and admin-only. When an administrator clicks an AI translate button, the plugin sends the following to whichever provider is configured (Claude or OpenAI):

* The translatable string values from the page or component (text content, component property values, JSON loop values).
* The page title, used as context to disambiguate translations.
* The glossary entries you configured in the AI settings panel, if any.
* The source and target language names.

The plugin does not send post IDs, user data, license keys, URLs, or anything outside the translatable strings of the content being translated. The provider's standard data-handling policy applies (Anthropic and OpenAI both honour their published retention and training policies for paid API usage).

If the content you translate contains personal data of third parties, ensure you have a legal basis (consent, legitimate interest, etc.) under your jurisdiction before sending it to a third-party provider.

= Where is my AI API key stored? =
Encrypted via WordPress's `wp_encrypt()` on WP 6.8+, or stored as-is in the `wp_options` table on older WP versions. Either way, the key is admin-only — non-admin users with the `translate` capability cannot read or modify it via the panel or REST API.

== Changelog ==

= 1.2.12 =
* Fix: translating a category, tag or other term could delete the properties of an Etch component. WPML announces term translations through the same hook as posts, and the plugin read the term's ID as a post ID. When it matched a component's ID, that component lost its Etch meta, or its meta was copied onto an unrelated post. Only posts are synced now. Meta that was already deleted is not restored: recover the affected components from a backup.
* Fix: sending a string package to translation (for example "ACF Options Values") failed with "Internal server error" and left the rest of the batch unsent. String packages now go through together with Etch content.

= 1.2.11 =
* Fix: neutral `color-mix()` tokens in the builder panel switched from `in oklch` to `in oklab` to prevent Chromium's pinkish tint on low-chroma mixes, and added `color-scheme: dark` so native `<select>` controls and scrollbars match the dark panel.
* Fix: `interestfor` hint tooltips now gate anchor positioning (`inset: auto; margin: 0`) inside `@supports (position-area: block-end)` so browsers without CSS Anchor Positioning (such as Firefox) keep centered popover placement instead of stranding tooltips at `(0, 0)`, remain hoverable (WCAG 1.4.13), wire explicit `role="tooltip"` / `aria-describedby`, and only load the `interestfor` polyfill when native support is missing.
* Fix: Language Switcher component dropdown now relies on the implicit anchor from `popovertarget` (avoiding global `anchor-name` collisions across multiple instances), uses logical `position-area: block-end span-inline-end` with full inline/block flip fallbacks inside `@supports`, and removes the broken top-layer `position: absolute; top: 100%` fallback.
* Fix: replaced the `beforeunload` teardown listener with `pagehide` so back/forward cache (bfcache) restoration works when returning from WPML's Advanced Translation Editor.
* Improvement: license and reload confirmation modals now use native `<dialog closedby="any">` with `.showModal()`, `::backdrop`, `overscroll-behavior: contain`, real `<form>` submission, Escape isolation, and a pointer-coordinate light-dismiss fallback for Safari.
* Improvement: sidebar collapsible sections migrated to native exclusive `<details name="wxe-sidebar-tools">` with progressive `::details-content` / `interpolate-size` transitions and fallback exclusivity.
* Improvement: full keyboard, screen-reader, and motion accessibility pass across the panel — `aria-label` on icon-only controls, `aria-hidden="true"` on decorative SVGs, `aria-pressed` / `aria-expanded` sync, keyboard-accessible locked sections, `:focus-within` / `(hover: none)` row actions, `<search>` + `<input type="search">`, `prefers-reduced-motion` and `forced-colors` support, semantic `<progress>` loading spinner, accessible copy feedback with fallback, scroll-driven fade hints on the pill bar, `content-visibility: auto` on long lists, logical RTL properties, and `URLSearchParams` query handling.

= 1.2.10 =
* Improvement: short labels keep their previous translation when lightly edited. WPML's reuse pass compares whole words and needs more than 50% in common, so button labels and headings rarely qualified ("Jetzt bewerben" → "Jetzt bewerben!" scores 35.7%) and held the whole translated page instead. After WPML's pass, a second pass pairs a new text with the removed text at the same position when their characters are at least 60% alike (97% for that example, 70% for "Mehr erfahren" → "Mehr lesen"). Real rewrites stay below it ("Über uns" → "Unser Team", 32%) and still keep the page at its previous version until translated.
* Improvement: changing a link target no longer holds the translated page. Link paths are registered as texts, and one path is never "similar" to another (/contact/ → /contact-new/ is 0% for WPML). A link that replaces another at the same position now keeps the previous translated link, marked "needs update". A link with no previous translation renders as it is in the original instead of blocking the page, since it is not visible text.
* Fix: the resync stats counted a translation that kept its previous content (texts pending) as `translations_updated`. It is now reported as `translations_kept`.

= 1.2.9 =
* Fix: editing a text in the original made the translated page show the source language until the text was translated again. Visitors of the English page of a German site suddenly read German. Three things combined: a string's identity is the md5 of its value, so an edited text registers as a NEW string; saving the original then deleted the old string together with its translations; and the resync that runs after every Etch save (and Force Sync, and job completion) rebuilt the translated post from the original, writing untranslated strings in the source language. WPML never shows this with its own page-builder integrations, because it does not rebuild translated posts when the original is saved, and it carries translations over to edited texts.
* New: translations of edited texts are carried over, the way WPML does it for Gutenberg, Elementor and Beaver Builder. Etch strings are now registered in document order with their WPML location, and before stale strings are cleaned up WPML's own reuse pass (`WPML_PB_Reuse_Translations`) pairs each new string with the one it replaced — same location and similar text, or similar text alone — and copies its translations with status "needs update". The translated page keeps the previous wording while layout and structure changes still apply immediately. The page stays "Needs Update" until the text is translated again, since completeness only counts completed translations. Translated component prop defaults use the carried-over wording too.
* New: while any text has neither a completed nor a carried-over translation (a new text, or a text rewritten beyond recognition), the translated post keeps its previous content instead of mixing in source-language text — WPML's own behaviour. It is rebuilt as soon as the pending texts are translated. The previous content is captured before WPML's writers overwrite the translated post, so this also holds when a translation job for the page is completed.
* New: filter `zs_wxe_translated_post_content( $content, $original_post_id, $translated_post_id, $lang, $translations )` runs right before a translated post is written.
* New: filter `zs_wxe_keep_previous_translation` (default `true`). Return `false` to restore the previous behaviour: translated posts are always rebuilt, and untranslated texts show in the source language.
* Limit: a component prop default that is new, or rewritten beyond recognition, renders in the source language until translated, because defaults are resolved at render time and there is no stored content to keep.
* Note: 1.2.8 was not released separately; its changes ship in this release.

= 1.2.8 =
* Fix: a translated prop DEFAULT nested under a group prop was registered and translated, but never rendered — the front end kept showing the source language on every instance that inherited the default. Extraction has recursed into groups and condition wrappers since 1.2.7; injection at render time still read only the top level of `etch_component_properties` and skipped anything whose `default` was not a string. A group definition carries no string default (its value lives in its sub-properties), so every nested default fell through. Because Etch's component editor nests props under a group by default, this affected effectively every component. `TemplateTranslator` now walks the same tree the extractor registers: condition wrappers are transparent, group and repeater payloads are decoded, filled and re-encoded in Etch's exact format, and nested groups recurse. Only the parsed block being rendered is mutated, never stored content. Reported by Pontus Österlin.
* Fix: repeater props (`array` / `repeater`) were invisible to the plugin end to end. Etch has three composite prop types — group, condition wrapper and repeater — and only the first two were understood, so a repeater's item text was never registered, never sent to ATE, never applied to translated content, and its defaults never injected. Repeaters use the same brace wrapper as groups but around a JSON list (`{[...]}`), and each item matches the same sub-property definitions. Extraction, application and injection now treat groups and repeaters as one shape: `decode_group_value()` / `encode_group_value()` became `decode_composite_value()` / `encode_composite_value()` and handle both, item lists are walked per item, and item keys left unset still receive their sub-property's translated default.
* Fix: default injection now honours the same prop-type rule as registration. Only plain string props (`primitive: string`, no specialization) are translatable, but the injector applied any string default it found in the translation map — so a `url`, `image` or `select` prop whose default text happened to match a translated string was silently rewritten. Registration and injection now share `ComponentParser::is_translatable_prop_type()`.
* Fix: a group prop whose instance value is a dynamic binding rather than a serialized payload is left untouched by injection instead of being replaced with a static payload.
* Verified against Etch 1.6.7 and WPML 4.9.4 + String Translation 3.5.2: the composite prop model (group / condition / repeater), both payload wrappers and the default-resolution fallback are unchanged from 1.6.2, and every DOM selector, JS API and CSS token the builder panel depends on still exists.
* Note: existing translations are unaffected. The strings were already registered and stored with completed status — they were simply never read — so nothing needs retranslating, and per-instance values set as a workaround keep working and can be removed at leisure.

= 1.2.7 =
* Fix: texts inside NESTED component props were invisible to translation — zero strings registered, so ATE received nothing and the translated post was written with the original-language content. The parser only understood flat top-level string props; Etch serializes object/group props as nested JSON (`{{...}}` with escaped inner quotes) and hoists props defined inside condition wrappers to the parent level of the instance data (e.g. a `lede` prop nested under a "Show Lede" condition arrives as `attributes.lede`). Extraction now walks the component's prop-definition tree (groups recurse, condition wrappers are transparent), decodes Etch's group serialization on instance values, and collects string leaves — both instance attributes on pages/templates and prop defaults on the component itself. Select/condition/class-typed props remain excluded (enum tokens, expressions, style hashes).
* Fix: applying translations now recurses into group-serialized instance attributes, replacing text leaves and re-encoding in Etch's exact format. A byte-level round-trip guard skips any value whose serialization cannot be reproduced exactly, so unexpected variants are left intact rather than corrupted.
* New: `etch/raw-html` block content is now translatable (extracted and applied like `etch/text`); dynamic `{...}` expressions remain excluded.

= 1.2.6 =
* Reliability: the GitHub-releases update check no longer fails silently. The REST API lookup (subject to GitHub's 60 req/h unauthenticated rate limit per IP — easily exhausted on shared hosting) now falls back to the quota-free release-page redirect (`/releases/latest` → 302 → tag), verifying the `wpml-x-etch.zip` asset exists via HEAD before offering the update.
* UX: after a manual "Check for updates", the Plugins screen shows the outcome — success ("you are on the latest version"), update available, or the exact failure reason (including the rate-limit reset time when that is the cause).
* New: optional `ZS_WXE_GITHUB_TOKEN` constant (wp-config.php) authenticates GitHub API requests, raising the rate limit from 60 to 5000 req/h.

= 1.2.5 =
* Fix: Etch 1.6.2 compatibility — the Translations toolbar button rendered the WPML logo in full color and lost its status dot. Etch 1.6.2 no longer reflects the registered button id in the DOM (bits-ui generates its own ids), no longer emits `iconify--*` classes, and renders iconify icon names as full-color SVGs fetched from the iconify API — so every selector we used to find our button matched nothing, and the colored brand icon replaced the monochrome one. The button icon is now a monochrome globe glyph passed as an iconify icon-data object (`{body, width, height}` — raw `<svg>` strings render empty in 1.6.2), which inherits the toolbar color via `currentColor` and carries a `data-wxe-icon` marker inside the SVG body. That marker replaces the old id/class-based selectors used to locate the button for the status dot and panel positioning. Icon-data objects are supported by @iconify/svelte since v1, so this also works on Etch 1.5.x.

= 1.2.4 =
* Fix: translating an Etch component (wp_block) failed with "ATE didn't respond in time" and never opened the editor. Root cause (confirmed in production): the panel resolves the ATE editor URL over REST, but WPML's `wpml_tm_ate_jobs_editor_url` handler (`WPML_TM_ATE_Jobs_Actions::get_editor_url`) only returns a URL when `is_current_user_activated() || is_admin()`. Over REST `is_admin()` is false, and translators/managers are typically not flagged `ate_activated` (that user meta is only set when a user confirms an ATE invitation email; admins never need it in wp-admin). So the filter returned '' even though the ATE job and its `editor_job_id` were correctly created and persisted — the blocker was the UI gate, not job creation. `TranslationJobManager::resolve_translate_url()` now falls back to `build_ate_editor_url()`, which generates the editor URL directly from the persisted `editor_job_id` via the same `ate_api->get_editor_url()` call WPML makes internally, bypassing only the gate. The URL is byte-for-byte identical to the one a user gets from wp-admin (same signed token); access remains gated by the /translate-url REST capability check. This also removes the fallback to the classic editor, which 403s on modern WPML where it is disabled.

= 1.2.2 =
* UX: the "Missing WPML dependencies" admin notice is now self-service. When WPML is active but its database is incomplete (e.g. the `icl_string_packages` table was never created because String Translation's install/migration didn't finish), the notice explains the fix and links straight to WPML → Support → Troubleshooting ("Set up WPML tables again"). When WPML core itself is absent, it tells the user to install WPML + String Translation. The plugin never creates WPML's own tables — that repair belongs to WPML.
* Fix: the dependency health-check cache (12h transient) is now flushed on plugin activation. Previously, reactivating WPML x Etch after fixing the underlying WPML problem did nothing — the stale "missing dependency" notice lingered for up to 12 hours. A reactivation now forces a fresh check on the next admin load.

= 1.2.1 =
* Performance: `register_loop_strings` now skips the full walk + DB cleanup when `etch_loops` hasn't changed since the last registration. Hash of the option payload is stored in a transient (`zs_wxe_loops_registry_hash`) and invalidated on the `update_option_etch_loops` / `add_option_etch_loops` hooks. Filter `zs_wxe_force_loop_registration` provides an escape hatch.
* Reliability: closes a race condition where opening the WPML x Etch panel immediately after creating a new JSON loop showed empty status. The panel now forces a registration pass before reading status (idempotent thanks to the transient gate above — a no-op when nothing changed). The registration call accepts a `$force_context` parameter so it can run from the Etch builder frontend (`?etch=magic`), where the standard admin/REST guard would otherwise short-circuit.
* UX: the JSON Loops tab now re-fetches the loop list and statuses in the background when activated, swapping the view if the list signature changed. Loops created in another tab or in the Etch builder appear in the panel without requiring a wp-admin reload. The REST `languages-status` endpoint now also returns `jsonLoops` so the JS bridge can keep its snapshot fresh.

= 1.2.0 =
* Performance: per-request memoization of `translate_loops`. The `option_etch_loops` filter fires many times per frontend request (Etch core, themes, third-party plugins), and each call previously walked every loop and rebuilt the translation map. Results are now cached per request, keyed by current language. Cache only kicks in after the `wp` action has fired so the language switcher's URL refresh (which depends on the resolved current page) still runs on early calls.
* Performance: replaced the N+1 query loop in AI loop translation with a single batched `WHERE string_id IN (...)` lookup against `icl_string_translations`. Loops with 100 strings used to issue 100 queries to detect already-translated values; they now issue 1.
* Observability: `Logger::info` calls in the loop subsystem lifecycle (`register_loop_strings` count summary, `cleanup_stale_loop_strings` pruned count, `translate_loops` per-request stats). `Logger::error` on `$wpdb->last_error` after each cleanup `DELETE` so silent half-state failures surface in `debug.log` (gated by `ZS_WXE_DEBUG_LOG_LEVEL >= 4`, off by default).
* UX: AI loop translation responses now include `missing_count` when the AI provider returns fewer translations than requested (partial response). Lets callers detect that a follow-up round is needed instead of guessing from `translated_count` alone.
* Defensive: schema sniff for `etch_loops` shape on `register_loop_strings`. The first non-reserved loop is checked against the expected `1.x` shape (`name`, `config.type`, `config.data`); if Etch ever changes the shape we now log a warning and bail loudly instead of silently registering nothing. Sample size is one — sufficient unless Etch starts mixing shapes in the same option.

= 1.1.1 =
* Fix: Etch templates that reference components of post types other than `wp_block` (such as `wp_template_part`) could not be translated since v1.1.0. The new `component_id` validation introduced in v1.1.0 was over-restrictive, hardcoding `wp_block` as the only acceptable post type for components — `/translate-url` returned 404 ("invalid_component") for every other type. The validation now accepts any post type that WPML reports as translatable via `wpml_is_translated_post_type`, which is the same gate `validate_post()` uses for the page itself. Original intent of the validation (rejecting arbitrary non-translatable IDs) is preserved.

= 1.1.0 =
* Security: hardened the JS HTML-escape helper used across the panel UI. The previous implementation (`textContent → innerHTML`) escaped only `<`, `>`, and `&`, leaving `"` and `'` unescaped. Several attribute-context interpolations (post titles, language names, loop names, tooltips) were therefore vulnerable to attribute-breakout XSS by any user with `edit_posts` capability — the payload would fire when an admin opened the WPML x Etch panel on the affected post. The helper now escapes the full OWASP set (`& < > " ' /`); no call-site changes were needed.
* Security: tightened REST permissions. AI configuration and execution (`/ai/settings`, `/ai/test`, `/ai-translate*`), license management (`/license/activate`, `/license/deactivate`, `/license/status`), site-wide operations (`/resync/all`, `/toggle-loop-preset`) now require `manage_options` instead of being available to any user with `translate` capability. Read-only panel endpoints and per-post resync remain accessible to translators.
* Security: aligned the page-load payload (`wxeBridge`) with the REST permission split. License status injected via `wp_localize_script` is now reduced to `tier` + `is_valid` for users without `manage_options` (full payload — email, key_masked, expires_at — is admin-only). The `aiAccess` flag now requires `manage_options` in addition to license tier, so translators no longer see AI buttons that would only return 403. A new `canManageLicense` flag drives the license popup to render a read-only view for non-admins.
* Security: added `safeUrl()` helper to strip `javascript:`, `data:`, and `vbscript:` schemes from URL values before they are interpolated into `href`/`src` attributes in the panel. Defense-in-depth — all current URL sources come from server-trusted PHP, but this guards against any future regression where a user-controlled URL could reach an attribute sink.
* Security: completed `rel="noopener noreferrer"` on the three remaining `target="_blank"` panel links that lacked it. Footer links already had it; consistency now applied across all external links.
* Hardening: `UpdateChecker` now matches the public release zip by exact filename (`wpml-x-etch.zip`) instead of selecting the first `.zip` asset. Prevents auto-update from picking the wrong tier-specific zip if a future workflow ever uploads multiple zips per release.
* Reliability: AI prompt assembly no longer fatals when WPML returns a `null` default language code. `AiTranslationHandler::get_language_name()` now accepts `?string` and short-circuits cleanly on empty input.
* Reliability: AI provider errors now surface the actual error message from Anthropic/OpenAI in the WP_Error returned to the panel — previously a 4xx/5xx response collapsed to a bare "Unexpected response: 404", losing the provider's explanation (e.g. "model not found", "insufficient quota").
* Extensibility: AI model identifiers are now filterable. `apply_filters('zs_wxe_ai_model_claude', 'claude-sonnet-4-20250514')` and `apply_filters('zs_wxe_ai_model_openai', 'gpt-4o-mini')` let site owners pin or upgrade the model without forking the plugin.
* UX: JSON loops with partially translated strings (some translated, some new since the last translation pass) now show `Needs Update` (orange) instead of `Not Translated` (red). The aggregation reuses WPML's existing status semantics — no new state, no new UI; loops that are 100% translated stay green, loops with zero translations stay red. Useful on large loops (navigation menus, listings) where adding one new item previously made the badge appear as if all prior translation work had been lost.
* Robustness: license rate-limit transient is now scoped per user. The per-attempt cap was previously global, meaning one admin retrying could lock out other admins on multi-admin sites.
* Robustness: REST input validation hardened. `target_lang` is now validated against `wpml_active_languages` before being used in `/translate-url`, AI translate, and AI translate-loop endpoints — previously an authorised caller could pass an arbitrary language code and pollute `icl_strings` / `icl_string_translations` with rows for languages WPML doesn't actually serve. `component_id` is now validated as a real `wp_block` post before being used to create or open a translation job.
* Performance: license and AI options (`zs_wxe_license_key`, `zs_wxe_license_data`, `zs_wxe_ai_api_key`, `zs_wxe_ai_provider`, `zs_wxe_ai_tone`, `zs_wxe_ai_glossary`, `zs_wxe_ai_verified`) are now stored with `autoload=false`. They are read only inside admin/AI flows, so keeping them out of WordPress's `alloptions` cache shaves a small amount of memory off every front-end request.
* Architecture docs: added a "Translated Etch meta is derived from original" invariant section to `ARCHITECTURE.md` documenting the wildcard `etch_%` / `_etch_%` meta sync behaviour, and a "Frontend XSS audit — 2026-05-03" section recording the audit performed for this release. Removed stale claims in `ARCHITECTURE.md` about `etch/element` href being translated via WPML's `type="link"` link-conversion subsystem — that mechanism was never wired in; the self-managed Etch package handles hrefs end-to-end like any other translatable string.
* Docs: new FAQ entries in `readme.txt` covering exactly what content AI translation sends to Anthropic / OpenAI, the provider's data-handling policies, the user's compliance responsibility for third-party PII, and how/where the AI API key is stored.
* Polish: removed a redundant `escapeHtml()` call in `translation.js` where the value was being escaped twice (once at interpolation, once again inside `setStatusLoading`), causing characters like `&` in language native names to render as `&amp;` in the loading overlay.

= 1.0.10 =
* Fix: pages and posts authored in the Classic Editor or plain Gutenberg whose Etch template renders the body via `{@post-content}` no longer revert to the original language after WPML completes a translation. The post-translation handler was unconditionally rewriting the translated post's `post_content` from the original — even when the original had zero Etch blocks and there was nothing for the plugin to layer on top — silently undoing WPML's translation. The handler now short-circuits when the original `post_content` contains no `wp:etch/*` blocks, leaving WPML's output untouched. Etch-authored content is unaffected.

= 1.0.9 =
* Polish: loop and component cards in the main content area get a touch more vertical padding when they contain a single language row, so their internal proportions match the multi-language layout instead of looking cramped.
* Polish: on sites with a single secondary language, the sidebar Languages chip now renders as a clean informational badge instead of a muted pill outline — clearer that it is a "target language" indicator, not a disabled filter.

= 1.0.8 =
* Fix: no more spurious `needs_update` on pages containing numeric UI labels ("01", "02"), CSS-like tokens ("12px", "#fff"), or pure glyphs ("→", "•", "…"). The completeness counter now excludes these from the "is this fully translated?" check, matching how WPML itself handles them at job-assembly time — those fields never reach ATE and are auto-completed with the source value. Counting them as pending produced false "Needs update" badges on pages that were, in fact, fully translated.
* New: `StringHandler::is_not_translatable()` public static helper. Delegates to WPML's own `WPML_String_Functions::is_not_translatable()` (numeric, CSS color, CSS length) and extends it to cover WPML's gap — whitespace-only, pure Unicode symbols, pure punctuation. Safe to call from other plugin code that needs the same filter.
* Note: registration behaviour unchanged. Non-translatable strings are still written to `icl_strings` (this matches WPML's own Gutenberg handler — it does not pre-filter at registration either). The fix is purely in the completeness counter, so no backfill or data migration is needed.

= 1.0.7 =
* Fix: heal now detects "phantom pointer" half-states — rows where `icl_translations.element_id` points to a WP post that no longer exists. WPML's own completion path cannot recover from this shape: it sees a non-null element_id and takes the "update existing post" branch, which silently no-ops on a missing post. Heal now clears the phantom pointer to NULL before invoking `wpml_tm_save_data`, which makes WPML take the "create new post" branch and materialize the translated post correctly.
* Fix: widened scan SQL in `heal_half_states_for_trid()` and the `/heal-half-states` backfill endpoint to include phantom rows via a `LEFT JOIN wp_posts`. Previous versions only caught the `element_id IS NULL` shape and missed sites where WPML left behind deleted-post pointers.
* Telemetry: new `Heal clearing phantom element_id pointer` log line with `translation_id` and `phantom_element_id` so you can see when a phantom is being repaired. Regular `Heal materializing` entry now includes a `phantom: true/false` flag.

= 1.0.6 =
* Fix: half-state translations (WPML status = Complete with no translated post actually created) are now healed automatically on panel open. The panel re-invokes WPML's native completion path (`wpml_tm_save_data`), which materializes the missing post from the already-translated strings. Root cause of the half-state remains upstream in WPML/ATE — this is a defensive repair path.
* New: admin-only REST endpoint `POST /wpml-x-etch/v1/heal-half-states` for site-wide backfill of pre-existing orphan rows. Supports `dry_run=true` for audit and `trid=<id>` for scoped repair. Intended for one-off use on sites that accumulated half-states before v1.0.6.
* Protection: MySQL `GET_LOCK` on trid+lang prevents two concurrent panel requests from both triggering WPML's post-creation path (which would produce duplicate posts). Per-row circuit breaker disables healing after 3 failures in an hour, so a persistent upstream issue can't loop.
* Telemetry: every heal attempt, success, lock conflict, or failure is logged via `Logger::info`/`Logger::warning` with `trid`, `lang`, `job_id`, and `strings_count`. Use this to measure how often half-states occur in the wild.

= 1.0.5 =
* Fix: Languages filter in the sidebar rendered flag + code as plain text (no pill outline) when only one secondary language was configured. Static single-language chip now includes the base `.wxe-chip` class so it inherits pill shape like the multi-language button variant.
* Improvement: "View details" modal in the Plugins screen now shows the changelog of the available remote version, not the locally installed one. `UpdateChecker` fetches `readme.txt` as a standalone release asset (published alongside the zip) and parses it for the modal. Falls back to the local file if the asset is missing.
* Docs: narrow the "stuck jobs" install warning in readme and AGENTS — since v1.0.4 auto-resolves orphan "Complete" rows, only "In Progress" ghosts still require manual cancel + re-send.

= 1.0.4 =
* Fix: panel no longer shows "Complete" on pages that have no real translated post. Ghost rows in WPML's icl_translation_status (left over from translation attempts that predated this plugin, or from aborted jobs) are now detected at read time and reported as "Not Translated", matching WPML's own Pages-list view.

= 1.0.3 =
* Refactor: remove LicenseManager singleton — now injected via constructor like all other services.
* Refactor: replace closures in hook registrations with named methods (exclude_translation_priority_taxonomy, do_register_ui_strings).
* Refactor: inject PanelConfig into AiTranslationHandler instead of instantiating internally.
* Refactor: replace get_posts "s" search in backfill_component_refs with direct $wpdb query for better activation performance.
* Refactor: PanelConfig::get_locking_mode() is now an instance method — LicenseManager injected via constructor.
* Dev: add PHPDoc to all Logger methods.

= 1.0.2 =
* Fix: fatal TypeError on PHP 8.x when loop items use non-numeric array keys (e.g. Etch 0.0.7). Removed arithmetic on array index in LoopTranslator.
* Note: loop string names have changed — existing loop translations will need to be re-translated after updating. Run Force Sync and re-translate any loop strings.

= 1.0.1 =
* Fix: preserve significant whitespace in etch/text strings (trailing spaces before inline links were trimmed during registration, causing translations not to match at render time).

= 1.0.0 =
* First public release.
