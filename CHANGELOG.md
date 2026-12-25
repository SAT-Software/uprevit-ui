# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.16.5] - 2026-12-25

### Updated

- Updated monorepo package versions to `0.16.5`.
- Linked the docs logo back to the app dashboard.
- Showed the member's email with their name in activity logs. Entries without a recorded email are unchanged.

## [0.16.4] - 2026-12-25

### Updated

- Updated monorepo package versions to `0.16.4`.
- Stored the blog preview image fonts in the repository so the marketing build no longer downloads them for these images.

### Fixed

- Treated an empty label list as empty in the "is empty" and "is not empty" filters on Label Components and Symbols & Graphics.

## [0.16.3] - 2026-12-24

### Updated

- Updated monorepo package versions to `0.16.3`.

### Fixed

- Stopped marking unchanged rows in the version comparison when an exported workbook is imported again without edits.
- Showed a deleted row or column and a newly inserted one as removed and added instead of one edit, except in rare cases such as a nearly full sheet.
- Showed a replaced sheet as removed and added when it was the only sheet in the workbook.
- Matched custom symbols that were deleted and added again with exactly the same name.

## [0.16.2] - 2026-12-24

### Updated

- Updated monorepo package versions to `0.16.2`.

### Fixed

- Marked text edits that the version comparison missed, such as "ISO/TR 24971" changed to "ISO/TS 24971", because the text was read as a date.
- Stopped marking a completion date as changed when both versions show the same day.
- Stopped pairing two different compliance standards whose names and descriptions look the same when joined.

## [0.16.1] - 2026-12-24

### Updated

- Updated monorepo package versions to `0.16.1`.

### Fixed

- Matched a library symbol that was deleted and added again in a later version, so the comparison shows one symbol with only its changes marked, instead of one removed and one added.

## [0.16.0] - 2026-12-24

### Updated

- Simplified the version comparison on all seven product pages. Old values are red with a line through them, new values are green and added values are blue.
- Replaced the banner, badges and highlight boxes with an info button that explains the colors and counts the changes on the open page.
- Showed old and new images and label artwork side by side, and marked changed legend entries.
- Removed the Highlight and Inline modes from sheets. Rows and headers now grow to fit changed text.
- Updated the documentation for the new comparison view.
- Updated monorepo package versions to `0.16.0`.

### Fixed

- Stopped marking unchanged images and labels as changed.
- Matched edited standards and renamed custom fields when a comparison skips a version.
- Kept product pages working when label, standards or custom field lists are missing.

## [0.15.0] - 2026-12-22

### Added

- Added a **Recently deleted** tab to Source files, where Admins and Users can restore deleted files and folders for 30 days.

### Updated

- Updated the Privacy Policy, Data Processing Agreement, and documentation to explain how long deleted source files are kept.
- Updated monorepo package versions to `0.15.0`.

### Fixed

- Detected the real format of uploaded images, so a PNG or WebP named `.jpg` uploads correctly and unsupported formats are refused with a clear message.
- Cleared old callouts when label artwork is replaced or removed.
- Turned off deleting inside source folders linked to a product version that is in review, released, or obsolete, with a note to unlink the folder first.

## [0.14.0] - 2026-12-22

### Added

- Added full workspace exports in Settings and platform admin Offboarding, with progress, an expiry time, and separate downloads for large workspaces.
- Added pausing and resuming for workspaces with a linked subscription, with a banner while the workspace is paused.
- Added a guide to exporting a workspace.
- Published the manual vs automatic medical device label comparison guide on the marketing blog.

### Updated

- Changed storage usage and limits to show the files currently stored instead of monthly uploads.
- Made audit log CSV exports free, and updated the pricing page, billing cards, and documentation to match.
- Updated the Terms of Service, Privacy Policy, and Data Processing Agreement for usage charges, paused workspaces, and export file deletion.
- Marked single sign-on as available by arrangement.
- Updated monorepo package versions to `0.14.0`.

### Fixed

- Blocked discarding an import while a plan number is still being checked.

## [0.13.0] - 2026-12-18

### Added

- Added threaded replies to workflow comments and change requests, with replies in history and notifications.
- Added personal data deletion requests and a platform admin Offboarding tab with contract dates, safeguards, deletion previews, and approvals.
- Added export tracking on product pages and a Download action in completion notifications.
- Added a session expiry banner and automatic retries for temporary session renewal failures.
- Published the EU eIFU and EUDAMED URL guide on the marketing blog.

### Updated

- Redesigned workspace pages, product details, workflows, reports, Analytics, settings, support, platform administration, and documentation.
- Let admins edit product details, assign projects, and resolve duplicate plan numbers during import review.
- Consolidated export menus and moved workbook import metadata to a hidden sheet while retaining support for older exports.
- Switched billing to monthly only, added invoice reminders, and let platform admins retry usage events that require manual correction.
- Updated the Terms of Service to describe monthly platform and storage fees and per-report download charges.
- Added pull request checks, dependency audits, and a seven-day minimum release age for new package versions.
- Updated monorepo package versions to `0.13.0`.

### Fixed

- Restored sheet loading and accurate redline counts for workbooks saved in the legacy format.
- Counted sheet reorders in redlines and restored the ascending, descending, and unsorted column cycle.
- Protected unsaved import edits on dismissal and blocked dismissal while changes are being checked.
- Restored the product editor lock while your export is queued or processing, without blocking other products.
- Reset product, project, and department searches to page one, including lists inside projects and departments.
- Included workflows ready to complete in the product's In progress filter.
- Fixed session recovery after failed retries, excluded pending invoices from due notices, and resized Analytics charts when data replaces an empty state.

## [0.12.0] - 2026-12-01

### Added

- Added global search. Open it from Search in the sidebar or with ⌘K / Ctrl+K to find products, projects, departments, workflows, pages, and settings, and jump straight to them.
- Added Approver and Manager access. Workspace admins pick a member's access when they invite them and can change it later from the Users and Admins tabs, including giving an Admin Manager access.
- Added a Billing tab for Managers with the plan, current term, included seats, references, and invoices, plus an invoice page with line items and a PDF download.
- Added Mark as paid on invoices for platform admins, which records a bank transfer in Chargebee.
- Added the Workspace Audit Trail, Saved Report Queries, Export Jobs module, workbook tab exports, product capabilities, product tab registry, symbol tables shell, and report filters organized by entity and product tab.
- Added Ask AI Zero Data Retention (ZDR) provider routing, docs chat limits, and contract end date UI.
- Added the marketing site blog with per-post Open Graph images, blog newsletter signup (double opt-in confirm and unsubscribe), and public contact form with Cloudflare Turnstile.
- Added the marketing Resources hub with the Free Tools hub and Label Diff comparator (including PDF verification report export), Templates hub with FDA QMSR labeling checklist, and country-by-country Standards Glossary.
- Added marketing legal pages, a legal footer column, branded 404/error pages, SEO setup (`sitemap`, `robots`, `llms.txt`), PostHog analytics and conversion tracking with cookie consent, HTTP security headers, and Amplify deploy status checks.

### Updated

- Migrated the product app and marketing site to the new design system tokens and redesigned the dashboard, navigation, overlays, entry/error/loading screens, pricing, contact, platform overview, and blog pages.
- Upgraded Next.js, React, Node.js 24, and the SheetJS parser, and cut main-thread work and initial JS on marketing and app routes.
- Styled headers and added autofilter in sheet exports, and redesigned invite and change-access dialogs.
- The Usage tab shows Full seats (Admins and Users) and Approver seats separately; Manager-only members are free. The pricing page reflects the one-time platform fee, Approver seats, and free Manager-only members.
- The import template has one optional Project column that matches an existing project's name or project number; missing projects show as errors in review until an existing project is assigned.
- Updated the docs for the new access types, seat limits, and Billing tab, and showed the latest 10 releases on the changelog page.
- Applied launch security hardening and fixed open bugs, Amplify Turbopack caching, and SSO pricing copy.
- Updated monorepo package versions to `0.12.0`.

### Removed

- Removed Univer and unused runtime dependencies, kept devtools out of production, and stopped retrying 4xx queries.
- Removed unused marketing landing components and CloudFront marketing CDN configuration.
- Removed automatic department and project creation from product template import.

## [0.11.0] - 2026-11-03

### Added

- Added an admin-only Import page that creates products from the Uprevit template, with a review step before any product is created.
- Added PostHog error tracking for browser and server errors, with source map upload and Core Web Vitals.
- Added a same-origin `/ingest` proxy for PostHog so ad blockers do not drop errors or support traffic.
- Added an approval workflows walkthrough video to the documentation.
- Added the landing page demo video, which plays muted and looped and respects reduced motion.
- Added keyboard-accessible drill-down links to the Analytics created vs released, due-date calendar, and pending approvals charts.
- Added search and load more for departments and projects in the Analytics filters.

### Updated

- Unified loading, empty, and error states across the app, with retry on errors and a Clear filters action on filtered empty states.
- Paged the Analytics drill-down product lists and show their total count.
- Tidied the Analytics chart sizing and due-date calendar layout, and marked today on the calendar.
- Updated monorepo package versions to `0.11.0`.

### Removed

- Removed Sentry from the app.
- Removed the unused Lottie animation, report feature video, and `lottie-react` package.

### Fixed

- Fixed Analytics filter load errors showing alongside the All option.
- Fixed the due-date calendar loading range so it matches the loaded range.
- Refreshed product lists when a template import stops early.
- Reset out-of-range list pages and stale report errors.
- Fixed the landing page demo player not receiving hover and clicks.

## [0.10.0] - 2026-10-31

### Added

- Added a redesigned Analytics page with pipeline by stage, a due-date calendar, created vs released, what blocks submission, departments by stage, and pending approvals.
- Added six Analytics summary tiles, period, department, and project filters, and a filtered product list from any tile or chart segment.
- Added multi-sheet workbooks with sheet management, drag reordering, overflow navigation, and multi-sheet Excel import and export.
- Added walkthrough videos for Workspace, Operational Parameters, Notifications, Exports, Archives, and Bookmarks.

### Updated

- Improved workbook keyboard editing, Word paste, selection, row sizing, insertion, conditional formatting, and redline order.
- Kept workbook values, formatting, and metadata through save and Excel round trips.
- Polished the workbook toolbar, scrollbars, sheet bar, and header controls, and improved grid focus and accessibility.
- Sped up product and analytics pages by loading each workbook with its own tab and loading the Excel library only when needed.
- Kept the product team read-only on earlier versions and marked members removed from the workspace.
- Refreshed bookmark lists after a new product version is created.
- Opened the export confirmation from the product header PDF button and renamed the export buttons.
- Refreshed the getting started, product, Redlines, Reports, and Source Files videos and showed docs videos at full frame.
- Updated monorepo package versions to `0.10.0`.

### Fixed

- Fixed image comparisons to match rows through version ancestry and show failed comparisons clearly.
- Kept portrait and landscape label images within the editor bounds.
- Kept edited standards descriptions and showed readable custom-field activity values.
- Fixed boolean filters, table-column labels, and OEM manufacturer wording.
- Fixed the mobile product header covering the workbook toolbar.
- Removed hover transition delays.


## [0.9.2] - 2026-10-18

### Added

- Added a Changelog page to the documentation.
- Added documentation for Analytics, Notifications, Support, and System Status.

### Updated

- Updated the documentation to match the current app.
- Updated monorepo package versions to `0.9.2`.

## [0.9.1] - 2026-10-17

### Added

- Added a System Status sidebar link when a status page URL is configured.
- Added a client health endpoint for uptime monitoring.

### Updated

- Renamed Send feedback to Contact Support and updated its icon.
- Simplified the Help sidebar navigation.

### Removed

- Removed the unused Feedback and Help Center placeholder pages.

## [0.9.0] - 2026-10-15

### Added

- Added Support conversations powered by PostHog, with screenshot attachments, unread replies, and paged history.
- Added an opt-in session replay setting for workspace admins.
- Added more standards to the compliance catalog.

### Updated

- Updated the sidebar feedback to use Support in place of Heardsy and Sentry.

### Fixed

- Fixed workbook unsaved-change tracking across edits and saves.
- Fixed workbook imports that finish while a save is in progress.

## [0.8.0] - 2026-10-10

### Added

- Added approval workflows for every workspace, including multi-product drafts, approver assignments, automatic or Initiator-controlled completion, rejection, cancellation, and release history.
- Added change requests, scoped discussions, image attachments, change notices, and Approve again for products edited during review.
- Added approver replacement, unavailable-approver warnings, and manual reminders.
- Added advanced workflow search with saved searches.
- Added Product Owners and Contributors with product-team management and edit permissions.
- Added an in-app notifications bell and notifications page, plus email notifications for product teams and workflows.
- Added the released version and active workflow to product tables and the product header, and a Workflows list on the product page.
- Added Approval Workflows documentation and Ask AI for documentation questions.
- Added multi-sheet Excel workbook import for product data grids.
- Added Heardsy feedback in the sidebar with a Sentry fallback.

### Updated

- Updated the app stage from Alpha to Beta and marked Workflows as New in the sidebar.
- Updated the product lifecycle to Draft, Submitted, In Review, Released, and Obsolete, with archiving tracked separately. Submit now marks a version Submitted; workflows release it.
- Updated product version controls and hover cards to show working, released, and obsolete versions with their workflow links.
- Updated user profiles with a Unit field and label components with Print Direction.
- Updated documentation and release guidance for `0.8.0` Beta.
- Updated monorepo package versions to `0.8.0`.

### Fixed

- Fixed release links and product metadata editing permissions.
- Fixed non-admin users seeing the Invite users button.
- Fixed Ask AI chat history being shared between accounts and Amplify builds failing without OpenRouter settings.
- Fixed horizontal scrolling in product data grids and truncated analytics chart labels.
- Fixed notification read state during in-flight saves, failed picker retries, and saved-search deletion errors.
- Fixed the product member picker retrying failed loads without stopping and keeping stale members when Retry follows a failed refresh, and workflow image links expiring on closed workflows left open.

### Removed

- Removed the approval workflows switch from Platform Admin and the Submit and release option.

## [0.7.0] - 2026-09-27

### Added

- Added a Back to product button in source folders linked to a product, including subfolders.
- Added a clear search button to the Product Specifications and Operational Parameters tables.
- Added department, project, and product description filters to reports.
- Added pause controls and reduced-motion support to marketing site media.

### Updated

- Updated the Basic UDI-DI label to Basic UDI in product views and documentation.
- Updated the source file upload limit from 4 to 50 files per upload.
- Updated the product data tables to always show scrollbars above pinned columns.
- Updated contrast, focus rings, badge colors, and heading structure across the app and shared UI.
- Updated table rows, card grids, and icon buttons to be keyboard and screen-reader accessible.
- Updated the monorepo from Bun to PNPM 11.21.0, including Amplify build commands.
- Updated frontend agent instructions.
- Updated monorepo package versions to `0.7.0`.

### Fixed

- Fixed new bookmarks not appearing in an open bookmark folder until a page refresh.
- Fixed standard dialogs closing when a duplicate standard is rejected.
- Fixed table search skipping rows whose first cell is empty.
- Fixed nested buttons, pagination, stat card hydration, and inconsistent create actions.
- Fixed Outfit font loading in both apps.
- Fixed dead CTAs, decorative mock controls, footer, and copy on the marketing site.
- Fixed PNPM installation in Amplify builds by bootstrapping it through Corepack.

## [0.6.1] - 2026-07-30

### Fixed

- Fixed Amplify production builds failing to resolve `@uprevit/ui/components/common/Icon` by clearing stale `node_modules` before install and stopping Amplify from caching workspace `node_modules`.
- Fixed `@uprevit/ui` package exports to include a `components/common/*` wildcard so shared common components resolve reliably.
- Updated `ThemeToggle` to import `Icon` via a relative path inside the UI package.
- Updated monorepo package versions to `0.6.1`.

## [0.6.0] - 2026-07-29

### Added

- Added a full application UI revamp with refreshed layouts, loading states, tooltips, and tab navigation across dashboard, departments, projects, products, archive, bookmarks, source files, reports, analytics, settings, and platform admin.
- Added product progress hover cards and an exports sheet for clearer product workflow status and export job handling.
- Added a bookmarked products tab on product listings and improved bookmark folder management UX.
- Added marketing site redesign for landing, pricing, contact, and resources pages, including refreshed design tokens, Outfit font, and section badges.
- Added shared `Icon` wrapper usage with `@hugeicons/core-free-icons` across the application.

### Updated

- Updated dialogs across the app to use shared `AppDialogContent` patterns for consistent layouts, actions, and loading states.
- Updated global design system styles and page header treatments for visual consistency.
- Updated source file folder management with improved pagination, sorting, and data-fetching hooks.
- Updated monorepo package versions to `0.6.0`.

### Fixed

- Fixed settings theme icon, sort controls, and user type badge display issues.
- Fixed admin-tab privilege toast spam for non-admin users.
- Fixed a production build break from a stale dashboard `DepartmentsCard` import.
- Fixed marketing Outfit font wiring into `--font-sans`.

## [0.5.2] - 2026-06-30

### HOTFIX

- Temporarily hid the Pricing calculator on the pricing page of the marketing app
- Updated monorepo package versions to `0.5.2`.

## [0.5.1] - 2026-06-21

### Updated

- Temporarily hid the Billing tab in workspace settings while a dedicated manager user group is planned.
- Updated AGENTS.md with notes on the future manager user group and billing access.
- Updated monorepo package versions to `0.5.1`.

### Fixed

- Fixed product workbook redline compare grids to remain read-only.

## [0.5.0] - 2026-06-19

### Added

- Added platform operator control plane UI with workspace detail, logs, and billing management screens.
- Added workspace usage tab, billing summary, and Chargebee-backed invoice detail with PDF download.
- Added workspace access frozen and removed eligibility screens with auth and onboarding integration.
- Added product workbook unsaved-change guard with navigation prompts and label tag status indicators.
- Added user removal controls and inactive member list management in workspace settings.
- Added Product Overview documentation page and consolidated seven-tab product guides.
- Added shared billing types, hooks, and utilities for workspace and platform-admin billing flows.

### Updated

- Updated platform admin dashboard layout, workspace detail, usage events, and billing tooling.
- Updated marketing pricing calculator for Chargebee usage pricing and yearly usage estimates.
- Updated redline styling with shared dark mode support across product views and workbook cells.
- Updated label tags editor with CORS image loading, keyboard shortcuts, and source-file link warnings.
- Updated documentation videos to use next-video player and refreshed compare-versions clip.
- Updated monorepo package versions to `0.5.0`.

### Fixed

- Fixed dashboard department and project card overflow on smaller viewports.
- Fixed product table row expansion to occur only when a component image exists.
- Fixed platform admin billing UI states for empty accounts, past due mirroring, and usage form staleness.
- Fixed TypeScript and Amplify build errors across platform admin and product workbook flows.

## [0.4.0] - 2026-05-28

### Added

- Added in-app documentation with Fumadocs, including embedded walkthrough videos in docs pages.
- Added Sentry error monitoring with user context sync across the application.
- Added sidebar user feedback entry via Sentry User Feedback.

### Updated

- Updated docs layout with a wider content area, sidebar feedback entry, and theme switch.
- Updated documentation videos to use a native video element in `DocsVideo` (replacing the media-chrome player).
- Updated monorepo package versions to `0.4.0`.

### Fixed

- Fixed docs search authentication and documentation video type handling from review feedback.
- Fixed Sentry integration issues from PR review feedback.
- Fixed Amplify production build issues related to documentation video rendering.

## [0.3.1] - 2026-05-24

### Fixed

- Fixed the production app build by using `product_description` when duplicating products.

## [0.3.0] - 2026-05-23

### Added

- Added URL-driven workspace list query parameters with shared list controls for departments, projects, and archives.
- Added server-backed pagination and filtering for workspace lists and archive views.
- Added infinite-scroll department and project pickers with a shared add-users dropdown pattern.
- Added server-backed workspace users list query wiring with an infinite user picker.

### Updated

- Updated product management flows and general UX polish across the application.
- Updated error handling and user-facing error messaging across the UI.
- Updated product audit metadata handling based on review feedback.
- Updated calendar dependencies to `react-day-picker` v10 with aligned `date-fns` versions.
- Updated monorepo package versions to `0.3.0`.

### Fixed

- Fixed archive page tab management and URL query parameter handling.
- Fixed premature project validation and duplicate search parameter handling.
- Fixed workspace table empty states when server-side filters return no rows.
- Fixed workspace list sort allowlists and removed unused legacy table filter code.
- Fixed archive department, project, and product sorting, pagination reset when `totalPages` is zero, and archive tab completion sync with error toasts.
- Fixed list loading skeletons and table column widths on department and project detail pages.
- Fixed redundant workspace list URL setter effect runs.
- Fixed Amplify build issues from conflicting user map annotations and aligned product updates to send `product_name` with `product_description`.

## [0.2.0] - 2026-05-04

### Added

- Added Product Information fields for device class and Basic UDI-DI, including supporting report configuration.
- Added standard symbol library selection with restricted external symbol image hosts.
- Added improved workspace onboarding with admin name capture and workspace ID copy support.
- Added a pricing calculator experience with shared sliding number UI support.
- Added product-aware upload structuring for workspace assets.
- Added refreshed black and white Uprevit brand assets across the product and marketing apps.

### Updated

- Updated product redline workflows across Product Information, Compliance Information, Product Specifications, Symbols & Graphics, and Label Tags.
- Updated label tag image diff handling to support base and next image comparison for modified states.
- Updated symbols, schematics, barcodes, and other component tables and dialogs for more consistent add, edit, and redline behavior.
- Updated reports UI with improved layout handling and blank-result empty states.
- Updated dashboard, sidebar, settings, archive, department, project, and product UI details for cleaner workspace interactions.
- Updated marketing pricing copy, demo presentation, favicon assets, and header/footer branding.
- Updated monorepo package versions and lockfile metadata to `0.2.0`.
- Updated app configuration to use the unified S3 hostname setup.

### Fixed

- Fixed redline image previews so base images are preserved and image diff badges render correctly.
- Fixed redundant label tag redlines when only key-only image data changed.
- Fixed modified label presence diffs in Symbols & Graphics tables.
- Fixed product specification submit behavior so save state resets correctly.
- Fixed fixed-row-height and truncation behavior in redline-heavy product tables.
- Fixed Product Information redline layout and dialog positioning issues.
- Fixed language and status badge layout issues in product redline views.
- Fixed logo file extension usage in the sidebar, onboarding shell, and marketing header.
- Fixed blank report result handling so users see an empty state instead of a broken or unclear page.
- Fixed minor UI consistency issues in skeleton states, toast behavior, dialogs, sliders, and alert dialogs.

### Removed

- Removed legacy single `logo.svg` assets after replacing them with dedicated black and white brand assets.
- Removed obsolete favicon asset usage from the marketing app in favor of the refreshed favicon set.

## [0.1.0] - 2026-04-03

### Added

- Initial production release of Uprevit.
- AWS Cognito authentication and onboarding flows.
- Workspace, department, project, and product management.
- Product documentation workflows including versioning, redlines, reports, exports, source files, and audit logs.
- Separate product app and marketing app structure in the monorepo.
- Bun/Turbo monorepo structure.
- Added Amplify monorepo deployment configuration.

## [0.1.1] - 2026-04-14

### HOTFIX

- update pricing strategy and add placeholder for now
- remove the feature section on pricing page
