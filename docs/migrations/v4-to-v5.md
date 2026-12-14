# Migrate from 4.x to 5.x

## Upgrade both packages

Frontend Libs Tailwind 5.x requires Eightshift UI Components 9.x. UI Components 8.x is no longer supported. Update both packages in your theme's `package.json` and run `bun install` from the theme directory:

| Package | Version |
| --- | --- |
| `@eightshift/frontend-libs-tailwind` | `5.0.0` |
| `@eightshift/ui-components` | `9.0.0` |

If you are upgrading from 3.x, follow the [Bun build migration](../../README.md#bun-build-migration) as well.

## Update styles and direct UI Components usage

- Replace `@eightshift/ui-components/styles-no-fonts` with `@eightshift/ui-components/styles` in your JS and CSS imports.
- Fonts are optional. Import `@eightshift/ui-components/font-allo` and/or `@eightshift/ui-components/font-dm-mono` separately as needed. With `sharedFonts`, include the chosen faces in the build entry processed by the shared-font publisher. Check `public/shared-fonts.json` and the loaded font files after building: both Allo and DM Mono can be published. Keep local delivery for faces the installed provider does not supply; avoid loading the same face twice.
- When using `styles-editor` or `styles-admin`, add the literal `es:css-reset` class to your Eightshift mount. If overlays render outside the mount, give them a dedicated portal container with the same class. Do not apply it to `body` or a wrapper shared with WordPress controls. `GutenbergBlock` scopes its inspector options and default portal containers automatically; custom portal targets remain the theme’s responsibility.
- If your theme imports UI Components directly, check the [UI Components 9 changelog](https://github.com/infinum/eightshift-ui-components/blob/main/CHANGELOG.md) for removed APIs and styling changes. For example, use `PageHeader` instead of `OptionsPanelHeader`, and use `FilePickerShell.File` or `FilePickerShell.Image` instead of rendering `FilePickerShell` directly.

## Check WordPress stylesheet ownership

Follow the [UI Components v9 migration guide](https://github.com/infinum/eightshift-ui-components/blob/main/docs/migrations/v8-to-v9.md) for entrypoint selection and version-specific fixes. Inspect theme and plugin bundles as well as stylesheet links: one document should load only one copy of UI Components CSS.

- When the theme supplies compatible CSS, return its already enqueued handle through `es_forms_styles_editor_ui_components_handle` or `es_forms_styles_admin_ui_components_handle` for the corresponding surface. If the asset is missing or not enqueued, return the incoming value so Forms can load its fallback.
- For Utils, confirm the installed plugin supports `es_utils_styles_editor_ui_components_handle` before replacing the legacy boolean `es_utils_has_editor_ui_styles` opt-out. The new filter takes the same editor handle as Forms. Do not force the legacy opt-out when testing fallback behavior.
- Verify Gutenberg menu hover contrast, keyboard focus, Escape returning focus, and popover edges. Check that plugins still load their fallback without the theme provider.

## Check Stylelint compatibility

Run the project’s CSS lint command after upgrading. If Stylelint reports `declaration-block-single-line-max-declarations` as unknown, use a compatible preset or remove that key from a local copy of the imported rules before exporting the config. Setting an unknown rule to `null` may still fail. For `declaration-property-value-no-unknown`, limit any exceptions to verified Tailwind `--value()` or `--spacing()` expressions and intentional browser fallbacks in the affected file. Do not disable validation globally or edit installed dependencies.

## Update imports and inspector options

| If you use… | Migrate to… |
| --- | --- |
| `GutenbergBlock` with `noOptionsContainer` | Remove the prop. Options render in a reset scope inside `InspectorControls`. If you relied on the automatic wrapper, render a `Panel` inside your options component. |
| `GutenbergBlock` with a `title` for the inspector panel | Remove the prop if it was only used as the panel heading. Render an explicit heading in your options component if you still need one. |
| `PickerPlaceholder` | Replace the package import with a theme-local preset picker. You can still use the exported `BlockInserter` to insert each preset's blocks. |
| `LinkSectionEditor` | Replace the package import with a theme-local link section editor. `wpSearchRoute` remains available for WordPress link searches. |
| `ThemeOptionsPage` or `EsThemeOptionsContext` | Keep your existing imports. The settings page uses `PageHeader` internally; the context API is unchanged. |
| `FileSelector` or `MediaPicker` | Keep your existing imports. Both use the new picker shells internally. Review any props you pass through to the generic file shell against `FilePickerShell.File`. |

`BlockInserter` no longer supports the `small` prop. Remove it from call sites. The `ServerSideRender` wrapper requires a WordPress or Gutenberg build that exports [`useServerSideRender`](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-server-side-render/#useserversiderender).

Rebuild the theme, then check a block's inspector, media selection and removal, and the settings page if your theme uses it. Check that overlays still pick up the expected styles when opened outside the main editor or admin mount.
