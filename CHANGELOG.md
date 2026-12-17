# Changelog
All notable changes to this project will be documented in this file.

## [v2.100.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.100.0...v2.100.1) - 2026-12-17

- group progress: show a sub-group's average score in the grid, with the same score ring, success check at 100 and empty cell at 0 as a user score
- left navigation: place nested items in a group owned by their parent, so assistive technology includes them in the tree

## [v2.100.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.99.0...v2.100.0) - 2026-12-17

- group progress: in the first-attempt view, show View answer when the result belongs to the user, opening that attempt's best graded submission; a missing submission opens an empty task (requires a backend that accepts `attempt_id` on best-answer)
- group progress: hide View answer and History when the first-attempt result belongs to one of the user's teams

## [v2.99.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.98.0...v2.99.0) - 2026-12-16

- group progress: choose between "All attempts (best)" and "First attempt only" on items allowing multiple attempts; the grid, the details and the CSV/ZIP exports follow the choice, which is kept in the URL (first-attempt scores require a backend supporting `attempt_view`)
- group progress: hide View answer in the first-attempt view

## [v2.98.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.97.2...v2.98.0) - 2026-12-10

- group Access: list membership grants for the whole group and for descendants, with edit when the manager can grant
- group Access: revoke a membership grant from a row
- group Access: search existing content to set new permissions for the group
- permissions: allow Can watch Result when Can view is Info (requires a backend that accepts that combination)
- fix the floating Save bar appearing after a parameters reload on Firefox

## [v2.97.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.97.1...v2.97.2) - 2026-12-03

- group progress: show the grid from the group's activity when the chapter's children cannot be listed, instead of an error
- group progress: link a column title, an answer or the history only when an attempt is available
- managers: "Select all" selects only directly managed rows, and removal skips ancestor-only managers
- left navigation: report the correct expanded state to assistive technology, and move arrow-key focus into an open folder
- smaller initial stylesheet, keeping only the Phosphor thin and fill icons in use
- fix theme tokens copied into component styles, which could override a customer's colors

## [v2.97.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.97.0...v2.97.1) - 2026-11-27

- fix a closed attempt opening its task read-only again, matching the "This attempt is over" banner
- history: label a read-only checkpoint or edit "Show", and keep the Events & Edits choice when switching tabs on the same item
- history: while observing a group, stay on the group's activity log
- history: checkpoints and edits share a save icon and diff-style change counts, opened from a chevron
- fix the full-frame task layout taking over History and other tabs, and keep a menu choice after leaving full frame on a narrow screen

## [v2.97.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.96.2...v2.97.0) - 2026-11-24

- tasks using the new Bebras API v3 now keep their own work in progress instead of the platform's current-answer autosave
- history: new "Events & Edits" view showing a task's editor checkpoints merged with the activity log, with "Load more" paging across both
- history: show the edits made between checkpoints, and restore the task to a previous checkpoint
- history: observers can open the observed user's editor history read-only
- settings: users can delete their own platform data (blocked, with an explanation and a link to My groups, if they hold a locked group membership)
- joining a group: a valid code for a group the user already belongs to now shows "You are already a member" instead of opening the join dialog (requires a backend that returns `reason: already_member`)
- fix the "Changes successfully saved" message disappearing after saving item parameters when the page refreshes
- fix tasks sometimes not being told to unload when the tab is closed or refreshed
- allow tasks to use the Web Share API

## [v2.96.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.96.1...v2.96.2) - 2026-11-06

- fix device-connected tasks (Bluetooth / WebSocket) failing to load when an analytics tracker script such as Matomo is added to the page head

## [v2.96.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.96.0...v2.96.1) - 2026-11-05

- internal maintenance

## [v2.96.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.95.3...v2.96.0) - 2026-11-04

- allow creating a new attempt when the route has no parent attempt
- remove free text and website from the user header (retired flat user fields)

## [v2.95.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.95.2...v2.95.3) - 2026-11-03

- add optional Content-Security-Policy for description iframes (new config key)

## [v2.95.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.95.1...v2.95.2) - 2026-11-03

- show more chapter children tiles on wide screens, with a max tile size

## [v2.95.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.95.0...v2.95.1) - 2026-11-02

- fix chapter stats first column squeezing on narrow screens
- update bebras device proxy

## [v2.95.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.94.6...v2.95.0) - 2026-10-23

- allow fullscreen for video embeds in item descriptions
- help: document that nested player iframes need the allowfullscreen attribute

## [v2.94.6](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.94.5...v2.94.6) - 2026-10-08

- item parameters: limit the description length
- fix the design of the item parameters page

## [v2.94.5](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.94.4...v2.94.5) - 2026-10-07

- Fix ALGOREA-GV: Sign in crash under blocked storage [`#2343`](https://github.com/France-ioi/AlgoreaFrontend/pull/2343)
- fix breadcrumbs NG0600 [`#2342`](https://github.com/France-ioi/AlgoreaFrontend/pull/2342)
- trigger a task relaunch (the iframe) when the url of the task changes [`#2341`](https://github.com/France-ioi/AlgoreaFrontend/pull/2341)

## [v2.94.4](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.94.3...v2.94.4) - 2026-10-06

- convert our version number so that it is handled as semver by sentry [`82ede72`](https://github.com/France-ioi/AlgoreaFrontend/commit/82ede72e1be7d7891aa1156a22b47c0ad8589518)
- Release 2.94.4 [`e787b43`](https://github.com/France-ioi/AlgoreaFrontend/commit/e787b43230fbc50a9c76d86135867533bfbc60e0)

## [v2.94.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.94.2...v2.94.3) - 2026-10-06

- do not report already handled chunk loading errors [`#2340`](https://github.com/France-ioi/AlgoreaFrontend/pull/2340)

## [v2.94.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.94.1...v2.94.2) - 2026-10-05

- Sentry: enrich xhr breadcrumbs for phantom API responses [`#2339`](https://github.com/France-ioi/AlgoreaFrontend/pull/2339)
- (fix) Auth: ignore late 401s after the session has already been replaced [`#2338`](https://github.com/France-ioi/AlgoreaFrontend/pull/2338)
- Auth: serialize temporary-user creation across tabs [`#2337`](https://github.com/France-ioi/AlgoreaFrontend/pull/2337)
- ALGOREA-FG: failover must retry breadcrumbs with the attempt returned by start-result-path [`#2336`](https://github.com/France-ioi/AlgoreaFrontend/pull/2336)
- Device proxy load diagnostics (ALGOREA-F9) [`#2334`](https://github.com/France-ioi/AlgoreaFrontend/pull/2334)
- ALGOREA-FG: refetch breadcrumbs after the route is recovered [`#2335`](https://github.com/France-ioi/AlgoreaFrontend/pull/2335)
- Fix ALGOREA-H0: tie score events to their item and attempt [`#2332`](https://github.com/France-ioi/AlgoreaFrontend/pull/2332)
- Remove @ngrx/component (fixes ALGOREA-G3) [`#2333`](https://github.com/France-ioi/AlgoreaFrontend/pull/2333)
- Better explicit entry msg2 [`#2331`](https://github.com/France-ioi/AlgoreaFrontend/pull/2331)

## [v2.94.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.94.0...v2.94.1) - 2026-10-01

- Better explicit entry msg1 [`#2330`](https://github.com/France-ioi/AlgoreaFrontend/pull/2330)

## [v2.94.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.93.1...v2.94.0) - 2026-10-01

- App version reload [`#2329`](https://github.com/France-ioi/AlgoreaFrontend/pull/2329)

## [v2.93.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.93.0...v2.93.1) - 2026-09-28

- Direct start on explicit-entry items for content viewers [`#2328`](https://github.com/France-ioi/AlgoreaFrontend/pull/2328)

## [v2.93.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.92.0...v2.93.0) - 2026-09-24

- Allow downloading larger Zip export (via background download and then notification) [`#2327`](https://github.com/France-ioi/AlgoreaFrontend/pull/2327)
- Clarify contest concepts [`#2326`](https://github.com/France-ioi/AlgoreaFrontend/pull/2326)
- fix cdk overlay crash on popover (seen on sentry) by upgrading [`#2325`](https://github.com/France-ioi/AlgoreaFrontend/pull/2325)
- ignore firefox errors which are due to security strong retriction in the client config [`#2324`](https://github.com/France-ioi/AlgoreaFrontend/pull/2324)

## [v2.92.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.91.0...v2.92.0) - 2026-09-14

- call unload on task teardown [`#2323`](https://github.com/France-ioi/AlgoreaFrontend/pull/2323)
- Multi-attempts [`#2322`](https://github.com/France-ioi/AlgoreaFrontend/pull/2322)

## [v2.91.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.90.2...v2.91.0) - 2026-09-03

- add NL to platform languages [`4946ea5`](https://github.com/France-ioi/AlgoreaFrontend/commit/4946ea5e45d00a62249e41a394f7d370f649b8b2)
- Release 2.91.0 [`288c25d`](https://github.com/France-ioi/AlgoreaFrontend/commit/288c25dc31af5992691db8e40c424f624a9cd498)

## [v2.90.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.90.1...v2.90.2) - 2026-09-01

- add a few more phosphor icons to the integrated ones [`#2321`](https://github.com/France-ioi/AlgoreaFrontend/pull/2321)

## [v2.90.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.90.0...v2.90.1) - 2026-08-31

- clear properly query args on return from login [`#2320`](https://github.com/France-ioi/AlgoreaFrontend/pull/2320)

## [v2.90.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.89.9...v2.90.0) - 2026-08-31

- Children display l2 [`#2319`](https://github.com/France-ioi/AlgoreaFrontend/pull/2319)

## [v2.89.9](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.89.8...v2.89.9) - 2026-08-05

- handle language change for temp users [`#2318`](https://github.com/France-ioi/AlgoreaFrontend/pull/2318)

## [v2.89.8](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.89.7...v2.89.8) - 2026-07-29

- handle another case for 'too many redirections' [`#2317`](https://github.com/France-ioi/AlgoreaFrontend/pull/2317)

## [v2.89.7](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.89.6...v2.89.7) - 2026-07-28

- fix the 'too many redirections' exception firing on manual nav after a path error [`#2316`](https://github.com/France-ioi/AlgoreaFrontend/pull/2316)

## [v2.89.6](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.89.5...v2.89.6) - 2026-07-28

- Fix compact menu on mobile [`#2315`](https://github.com/France-ioi/AlgoreaFrontend/pull/2315)

## [v2.89.5](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.89.4...v2.89.5) - 2026-07-28

- use takeUntilDestroyed to stop unbounded subscriptions [`#2314`](https://github.com/France-ioi/AlgoreaFrontend/pull/2314)
- use takeUntilDestroyed to stop unbounded subscriptions [`#2313`](https://github.com/France-ioi/AlgoreaFrontend/pull/2313)
- e2e: do not reuse the same groups for group change tests [`#2311`](https://github.com/France-ioi/AlgoreaFrontend/pull/2311)
- use takeUntilDestroyed to stop unbounded subscriptions [`#2312`](https://github.com/France-ioi/AlgoreaFrontend/pull/2312)
- use takeUntilDestroyed to stop unbounded subscriptions [`#2310`](https://github.com/France-ioi/AlgoreaFrontend/pull/2310)
- use takeUntilDestroyed to stop unbounded subscription [`#2309`](https://github.com/France-ioi/AlgoreaFrontend/pull/2309)
- harden side-effects (do not stop working on single error) [`#2308`](https://github.com/France-ioi/AlgoreaFrontend/pull/2308)

## [v2.89.4](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.89.3...v2.89.4) - 2026-07-16

- Top bar design improvements  [`#2307`](https://github.com/France-ioi/AlgoreaFrontend/pull/2307)
- fix memory leak related to cdk overlay not been destroyed [`#2306`](https://github.com/France-ioi/AlgoreaFrontend/pull/2306)
- remove teams from group progress [`#2305`](https://github.com/France-ioi/AlgoreaFrontend/pull/2305)

## [v2.89.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.89.2...v2.89.3) - 2026-07-13

- display item owner list on the parameter page [`#2304`](https://github.com/France-ioi/AlgoreaFrontend/pull/2304)

## [v2.89.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.89.1...v2.89.2) - 2026-07-13

- Release 2.89.2 [`2f9ec0b`](https://github.com/France-ioi/AlgoreaFrontend/commit/2f9ec0bb8f341f353b7ae6b8434b8409bb1bd01f)
- change icon of the stats tab [`6467ce5`](https://github.com/France-ioi/AlgoreaFrontend/commit/6467ce5039cecca6919997c3caeb69067d676da4)

## [v2.89.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.89.0...v2.89.1) - 2026-07-13

- Itemstats addsince [`#2303`](https://github.com/France-ioi/AlgoreaFrontend/pull/2303)
- Rename item tabs [`#2302`](https://github.com/France-ioi/AlgoreaFrontend/pull/2302)

## [v2.89.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.88.0...v2.89.0) - 2026-07-13

- Task tabs redesign [`#2301`](https://github.com/France-ioi/AlgoreaFrontend/pull/2301)
- clean perm function calls [`#2300`](https://github.com/France-ioi/AlgoreaFrontend/pull/2300)

## [v2.88.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.87.0...v2.88.0) - 2026-07-09

- Export progress as zip [`#2299`](https://github.com/France-ioi/AlgoreaFrontend/pull/2299)
- send context to crowdin [`#2298`](https://github.com/France-ioi/AlgoreaFrontend/pull/2298)
- improve the perm modal error text (to improve translations as well) [`#2297`](https://github.com/France-ioi/AlgoreaFrontend/pull/2297)

## [v2.87.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.86.5...v2.87.0) - 2026-07-08

- remove the community feature flag, use the left menu tab visibility [`#2296`](https://github.com/France-ioi/AlgoreaFrontend/pull/2296)
- allow anyone to view the dependency page (even if not allowed to edit) [`#2295`](https://github.com/France-ioi/AlgoreaFrontend/pull/2295)
- prerequisites: allow setting a threshold score [`#2294`](https://github.com/France-ioi/AlgoreaFrontend/pull/2294)
- Group composition reorg [`#2293`](https://github.com/France-ioi/AlgoreaFrontend/pull/2293)

## [v2.86.5](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.86.4...v2.86.5) - 2026-07-07

- when inviting a user who is already member: display a info box with an appropriate message instead of an error [`#2292`](https://github.com/France-ioi/AlgoreaFrontend/pull/2292)
- do some adaptations to e2e test to fix flakiness or provoke real bugs [`#2291`](https://github.com/France-ioi/AlgoreaFrontend/pull/2291)

## [v2.86.4](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.86.3...v2.86.4) - 2026-07-07

- display a warning on item permissions when the group does not have a path the current content [`#2290`](https://github.com/France-ioi/AlgoreaFrontend/pull/2290)
- Non-cancelling operator for persistence saves [`#2289`](https://github.com/France-ioi/AlgoreaFrontend/pull/2289)
- dedupe sync effects [`#2288`](https://github.com/France-ioi/AlgoreaFrontend/pull/2288)
- fix double-subscription in item-remove-button [`#2287`](https://github.com/France-ioi/AlgoreaFrontend/pull/2287)

## [v2.86.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.86.2...v2.86.3) - 2026-07-03

- Fix throwing forum guard [`#2286`](https://github.com/France-ioi/AlgoreaFrontend/pull/2286)
- Mobile display login on bottom left [`#2285`](https://github.com/France-ioi/AlgoreaFrontend/pull/2285)

## [v2.86.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.86.1...v2.86.2) - 2026-07-02

- better logo positioning in the sidebar [`#2284`](https://github.com/France-ioi/AlgoreaFrontend/pull/2284)
- disable tooltips on mobile [`#2283`](https://github.com/France-ioi/AlgoreaFrontend/pull/2283)
- reduce item-by-id file lenght by extracting syncs [`#2282`](https://github.com/France-ioi/AlgoreaFrontend/pull/2282)
- extract task flow from item-by-id component to simplify it [`#2280`](https://github.com/France-ioi/AlgoreaFrontend/pull/2280)
- change back button icon in neighbor nav to elbow left up [`#2281`](https://github.com/France-ioi/AlgoreaFrontend/pull/2281)
- split the too-large component in more files [`#2279`](https://github.com/France-ioi/AlgoreaFrontend/pull/2279)
- Tidy the main.ts bootstrap providers [`#2278`](https://github.com/France-ioi/AlgoreaFrontend/pull/2278)
- move the user cache out of the thread component [`#2277`](https://github.com/France-ioi/AlgoreaFrontend/pull/2277)
- Convert imperative store-syncing .subscribe() in components to signals / effect() [`#2276`](https://github.com/France-ioi/AlgoreaFrontend/pull/2276)
- Feature-file 'any' + remaining non-error '()' template casts [`#2275`](https://github.com/France-ioi/AlgoreaFrontend/pull/2275)
- Sweep  typings in  and error-adjacent code [`#2274`](https://github.com/France-ioi/AlgoreaFrontend/pull/2274)

## [v2.86.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.86.0...v2.86.1) - 2026-07-01

- Show logo in header when the menu is in compact mode [`#2273`](https://github.com/France-ioi/AlgoreaFrontend/pull/2273)
- Improve error handling in template 1 [`#2272`](https://github.com/France-ioi/AlgoreaFrontend/pull/2272)
- drop ChangeDetectorRef for can-enter component [`#2271`](https://github.com/France-ioi/AlgoreaFrontend/pull/2271)
- replace private constructor parameter by explicit parameters [`#2270`](https://github.com/France-ioi/AlgoreaFrontend/pull/2270)
- replace destroyed$ Subjects with takeUntilDestroyed() in services & directives [`#2268`](https://github.com/France-ioi/AlgoreaFrontend/pull/2268)
- Convert `styleUrls: [...]` arrays to the singular `styleUrl` [`#2269`](https://github.com/France-ioi/AlgoreaFrontend/pull/2269)

## [v2.86.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.85.0...v2.86.0) - 2026-06-23

- Replace manual component subscription teardown with `takeUntilDestroyed()` [`#2267`](https://github.com/France-ioi/AlgoreaFrontend/pull/2267)
- fix blinking tooltip when cursor is on its border [`#2266`](https://github.com/France-ioi/AlgoreaFrontend/pull/2266)
- migrate class-based HTTP interceptors to functional interceptors [`#2265`](https://github.com/France-ioi/AlgoreaFrontend/pull/2265)
- allow (via display parameters) an item to display the app name/icon instead of the breadcrumbs in the top bar [`#2264`](https://github.com/France-ioi/AlgoreaFrontend/pull/2264)
- do not keep a space for the score on no-score items [`#2263`](https://github.com/France-ioi/AlgoreaFrontend/pull/2263)

## [v2.85.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.84.1...v2.85.0) - 2026-06-23

- change left tab bar visibility rule: show as soon as there are &gt;1 tab [`#2262`](https://github.com/France-ioi/AlgoreaFrontend/pull/2262)
- Allow hiding item header [`#2261`](https://github.com/France-ioi/AlgoreaFrontend/pull/2261)

## [v2.84.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.84.0...v2.84.1) - 2026-06-22

- Fix chromium scroll [`#2260`](https://github.com/France-ioi/AlgoreaFrontend/pull/2260)
- fix throw on task config change: change comparator of route to a deep equal [`#2258`](https://github.com/France-ioi/AlgoreaFrontend/pull/2258)
- do not show 'this chapter has no content' panel when the children are  hidden for that chapter [`#2259`](https://github.com/France-ioi/AlgoreaFrontend/pull/2259)
- increase the reloadState delay to prevent channel pressure after a slow load [`#2257`](https://github.com/France-ioi/AlgoreaFrontend/pull/2257)
- migrate to self closing tags [`#2256`](https://github.com/France-ioi/AlgoreaFrontend/pull/2256)

## [v2.84.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.83.3...v2.84.0) - 2026-06-17

- left menu: configurable left tabs [`#2255`](https://github.com/France-ioi/AlgoreaFrontend/pull/2255)
- group tabs: switch to router outlet [`#2254`](https://github.com/France-ioi/AlgoreaFrontend/pull/2254)
- change url path of history and progress pages [`#2253`](https://github.com/France-ioi/AlgoreaFrontend/pull/2253)
- move item edit to router-outlet [`#2252`](https://github.com/France-ioi/AlgoreaFrontend/pull/2252)
- move item progress pages to router-outlet [`#2251`](https://github.com/France-ioi/AlgoreaFrontend/pull/2251)
- move item log to router-outlet [`#2249`](https://github.com/France-ioi/AlgoreaFrontend/pull/2249)

## [v2.83.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.83.2...v2.83.3) - 2026-06-16

- allow using a custom style for the left menu tab background [`#2250`](https://github.com/France-ioi/AlgoreaFrontend/pull/2250)
- move item forum  to router-outlet [`#2248`](https://github.com/France-ioi/AlgoreaFrontend/pull/2248)
- move item stats to router-outlet [`#2247`](https://github.com/France-ioi/AlgoreaFrontend/pull/2247)

## [v2.83.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.83.1...v2.83.2) - 2026-06-16

- move custom theme out of the base project [`#2246`](https://github.com/France-ioi/AlgoreaFrontend/pull/2246)
- migrate extra time item tab to router outlet [`#2245`](https://github.com/France-ioi/AlgoreaFrontend/pull/2245)
- move dependencies item tab to router outlet [`#2244`](https://github.com/France-ioi/AlgoreaFrontend/pull/2244)
- migration to zoneless [`#2243`](https://github.com/France-ioi/AlgoreaFrontend/pull/2243)
- scaffold item -&gt; router-outlet migration [`#2242`](https://github.com/France-ioi/AlgoreaFrontend/pull/2242)
- just remove all 'changeDetection: ChangeDetectionStrategy.OnPush' as it is now the angular default [`#2241`](https://github.com/France-ioi/AlgoreaFrontend/pull/2241)
- Modernize Angular components (batch 26). [`#2236`](https://github.com/France-ioi/AlgoreaFrontend/pull/2236)
- Modernize Angular components (batch 29). [`#2240`](https://github.com/France-ioi/AlgoreaFrontend/pull/2240)
- Modernize Angular components (batch 28). [`#2239`](https://github.com/France-ioi/AlgoreaFrontend/pull/2239)
- Modernize Angular components (batch 27). [`#2238`](https://github.com/France-ioi/AlgoreaFrontend/pull/2238)
- Modernize Angular components (batch 25). [`#2235`](https://github.com/France-ioi/AlgoreaFrontend/pull/2235)

## [v2.83.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.83.0...v2.83.1) - 2026-06-15

- fix the path to the device proxy lib asset file [`#2237`](https://github.com/France-ioi/AlgoreaFrontend/pull/2237)
- Modernize Angular components (batch 21). [`#2234`](https://github.com/France-ioi/AlgoreaFrontend/pull/2234)
- Modernize Angular components (batch 24). [`#2233`](https://github.com/France-ioi/AlgoreaFrontend/pull/2233)

## [v2.83.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.82.0...v2.83.0) - 2026-06-15

- Modernize Angular components (batch 19). [`#2229`](https://github.com/France-ioi/AlgoreaFrontend/pull/2229)
- Modernize Angular components (batch 23). [`#2231`](https://github.com/France-ioi/AlgoreaFrontend/pull/2231)
- Modernize Angular components (batch 22). [`#2230`](https://github.com/France-ioi/AlgoreaFrontend/pull/2230)
- support for device proxy for tasks [`#2232`](https://github.com/France-ioi/AlgoreaFrontend/pull/2232)
- Modernize Angular components (batch 20). [`#2227`](https://github.com/France-ioi/AlgoreaFrontend/pull/2227)
- Modernize Angular components (batch 15). [`#2228`](https://github.com/France-ioi/AlgoreaFrontend/pull/2228)
- Modernize Angular components (batch 18). [`#2225`](https://github.com/France-ioi/AlgoreaFrontend/pull/2225)
- Modernize ng comp 17 [`#2224`](https://github.com/France-ioi/AlgoreaFrontend/pull/2224)
- fix 2 search releated e2e tests flakiness [`#2226`](https://github.com/France-ioi/AlgoreaFrontend/pull/2226)
- Modernize Angular components (batch 16). [`#2222`](https://github.com/France-ioi/AlgoreaFrontend/pull/2222)
- Modernize Angular components (batch 14). [`#2221`](https://github.com/France-ioi/AlgoreaFrontend/pull/2221)
- Modernize ng comp 13 [`#2219`](https://github.com/France-ioi/AlgoreaFrontend/pull/2219)
- Modernize Angular components (batch 12). [`#2218`](https://github.com/France-ioi/AlgoreaFrontend/pull/2218)
- Modernize Angular components (batch 10). [`#2216`](https://github.com/France-ioi/AlgoreaFrontend/pull/2216)
- on validate, refresh the task token and request task the views (so that 'solutions' tab may appear) [`#2223`](https://github.com/France-ioi/AlgoreaFrontend/pull/2223)
- Modernize Angular components (batch 11). [`#2217`](https://github.com/France-ioi/AlgoreaFrontend/pull/2217)
- fix: make task-requested view change navigate so that the tab is changed as well [`#2220`](https://github.com/France-ioi/AlgoreaFrontend/pull/2220)
- Modernize Angular components (batch 9). [`#2215`](https://github.com/France-ioi/AlgoreaFrontend/pull/2215)
- Modernize Angular components (batch 8). [`#2213`](https://github.com/France-ioi/AlgoreaFrontend/pull/2213)
- Modernize Angular components (batch 7). [`#2212`](https://github.com/France-ioi/AlgoreaFrontend/pull/2212)

## [v2.82.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.81.1...v2.82.0) - 2026-06-12

- Modernize Angular components (batch 6). [`#2211`](https://github.com/France-ioi/AlgoreaFrontend/pull/2211)
- add a way to test the 'task API' both with E2E and for manual testing (task served locally) [`#2214`](https://github.com/France-ioi/AlgoreaFrontend/pull/2214)
- Modernize Angular components (batch 5). [`#2209`](https://github.com/France-ioi/AlgoreaFrontend/pull/2209)
- Improvement: Compact left menu at launch [`#2210`](https://github.com/France-ioi/AlgoreaFrontend/pull/2210)
- Modernize some more components collapsible-section relarted [`#2208`](https://github.com/France-ioi/AlgoreaFrontend/pull/2208)
- update the icon to show the left menu to ph-list (hamburger) [`#2207`](https://github.com/France-ioi/AlgoreaFrontend/pull/2207)
- use the double caret as icon to show the left menu [`#2206`](https://github.com/France-ioi/AlgoreaFrontend/pull/2206)
- modernize simple components to modern angular style [`#2205`](https://github.com/France-ioi/AlgoreaFrontend/pull/2205)
- wait for the delete button to prevent some e2e flakiness [`#2204`](https://github.com/France-ioi/AlgoreaFrontend/pull/2204)
- remove 3 unused components and 1 related style [`#2203`](https://github.com/France-ioi/AlgoreaFrontend/pull/2203)
- modernize 5 simple components to modern angular style [`#2201`](https://github.com/France-ioi/AlgoreaFrontend/pull/2201)
- left menu for groups: display chevron only for groups with children + allow closing the chevron [`#2202`](https://github.com/France-ioi/AlgoreaFrontend/pull/2202)
- remove  allowSignalWrites flag which is now deprecarted [`#2200`](https://github.com/France-ioi/AlgoreaFrontend/pull/2200)
- modernize 10 simple components to modern angular style [`#2199`](https://github.com/France-ioi/AlgoreaFrontend/pull/2199)
- Update to Angular22 [`#2198`](https://github.com/France-ioi/AlgoreaFrontend/pull/2198)
- Display the "tabs" of the left menu vertically on the left of the menu instead [`#2196`](https://github.com/France-ioi/AlgoreaFrontend/pull/2196)
- Left menu vertical icons and collapse [`#2197`](https://github.com/France-ioi/AlgoreaFrontend/pull/2197)

## [v2.81.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.81.0...v2.81.1) - 2026-06-04

- do not purge phosphor icons which are selected at runtime [`#2195`](https://github.com/France-ioi/AlgoreaFrontend/pull/2195)

## [v2.81.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.80.0...v2.81.0) - 2026-06-03

- code improvement (review) related with the recent left menu icons feature [`#2194`](https://github.com/France-ioi/AlgoreaFrontend/pull/2194)
- allow configuring the icon to be used for a chapter or task in the left menu [`#2193`](https://github.com/France-ioi/AlgoreaFrontend/pull/2193)
- Display icons in the left menu and globally improve the design of the menu [`#2192`](https://github.com/France-ioi/AlgoreaFrontend/pull/2192)

## [v2.80.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.79.1...v2.80.0) - 2026-06-02

- fix a warning on that component [`#2191`](https://github.com/France-ioi/AlgoreaFrontend/pull/2191)
- Neighbor widget improvements [`#2190`](https://github.com/France-ioi/AlgoreaFrontend/pull/2190)
- Allow disabling prevnext nav [`#2189`](https://github.com/France-ioi/AlgoreaFrontend/pull/2189)
- implement bebrasapi v2 [`#2188`](https://github.com/France-ioi/AlgoreaFrontend/pull/2188)

## [v2.79.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.79.0...v2.79.1) - 2026-05-28

- move item thumbnail globally (instead of in strings) [`#2187`](https://github.com/France-ioi/AlgoreaFrontend/pull/2187)
- Item parameters: add hints +  rename section [`#2186`](https://github.com/France-ioi/AlgoreaFrontend/pull/2186)
- Display the item string form as multi-tabs [`#2184`](https://github.com/France-ioi/AlgoreaFrontend/pull/2184)
- item parameter: use languages returned by the service instead of trying all [`#2183`](https://github.com/France-ioi/AlgoreaFrontend/pull/2183)
- refactor the whole item parameter form (use typed reactive forms) [`#2182`](https://github.com/France-ioi/AlgoreaFrontend/pull/2182)
- fix left menu when the same item appears twice (double selection + neighbor nav) [`#2180`](https://github.com/France-ioi/AlgoreaFrontend/pull/2180)
- remove unused item display-related attributes from code/forms [`#2181`](https://github.com/France-ioi/AlgoreaFrontend/pull/2181)

## [v2.79.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.78.2...v2.79.0) - 2026-05-25

- Fix flakiness of some tests [`#2179`](https://github.com/France-ioi/AlgoreaFrontend/pull/2179)
- fix flaky relative time test: use fake clock instead [`#2178`](https://github.com/France-ioi/AlgoreaFrontend/pull/2178)
- Item description improvement [`#2177`](https://github.com/France-ioi/AlgoreaFrontend/pull/2177)
- make the e2e test more robust for race conditions [`#2176`](https://github.com/France-ioi/AlgoreaFrontend/pull/2176)
- update stats/history stat visibility (shown in less cases) [`#2175`](https://github.com/France-ioi/AlgoreaFrontend/pull/2175)

## [v2.78.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.78.1...v2.78.2) - 2026-05-25

- migrate display settings in a specific key (following a backend change) [`#2174`](https://github.com/France-ioi/AlgoreaFrontend/pull/2174)

## [v2.78.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.78.0...v2.78.1) - 2026-05-22

- improve e2e to avoid more flaky tests [`#2173`](https://github.com/France-ioi/AlgoreaFrontend/pull/2173)
- fix: recover on error in chapter children [`#2172`](https://github.com/France-ioi/AlgoreaFrontend/pull/2172)
- improve a bit the layout around the in-iframe description [`#2171`](https://github.com/France-ioi/AlgoreaFrontend/pull/2171)
- retry to connect to the notification service in case of identity change [`#2170`](https://github.com/France-ioi/AlgoreaFrontend/pull/2170)

## [v2.78.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.77.0...v2.78.0) - 2026-05-20

- Improve backlink tests resilience [`#2169`](https://github.com/France-ioi/AlgoreaFrontend/pull/2169)
- Chapter iframe descriptions [`#2168`](https://github.com/France-ioi/AlgoreaFrontend/pull/2168)
- Force e2efail on ngwarnings, then fix raised issues [`#2167`](https://github.com/France-ioi/AlgoreaFrontend/pull/2167)

## [v2.77.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.76.4...v2.77.0) - 2026-05-08

- fix loop tracking error (raising NG0956 & NG0955 warnings) [`#2166`](https://github.com/France-ioi/AlgoreaFrontend/pull/2166)
- allow direct access to history from the chapter stat grid [`#2165`](https://github.com/France-ioi/AlgoreaFrontend/pull/2165)
- remove the cookie sameSite arg which is not supported by the backend anymore [`#2164`](https://github.com/France-ioi/AlgoreaFrontend/pull/2164)

## [v2.76.4](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.76.3...v2.76.4) - 2026-04-29

- Do not report http errors to crash reporting [`#2163`](https://github.com/France-ioi/AlgoreaFrontend/pull/2163)

## [v2.76.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.76.2...v2.76.3) - 2026-04-24

- display the same scrollbar look as before in the left menu [`#2162`](https://github.com/France-ioi/AlgoreaFrontend/pull/2162)
- fix font deployment problem [`#2161`](https://github.com/France-ioi/AlgoreaFrontend/pull/2161)
- improve text in the chapter stats [`#2160`](https://github.com/France-ioi/AlgoreaFrontend/pull/2160)
- Update a few packages [`#2159`](https://github.com/France-ioi/AlgoreaFrontend/pull/2159)

## [v2.76.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.76.1...v2.76.2) - 2026-04-23

- Avatars in community [`#2158`](https://github.com/France-ioi/AlgoreaFrontend/pull/2158)

## [v2.76.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.76.0...v2.76.1) - 2026-04-22

- chapter stats: don't display the subtitle in the table [`#2157`](https://github.com/France-ioi/AlgoreaFrontend/pull/2157)

## [v2.76.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.75.0...v2.76.0) - 2026-04-22

- Chapter stats [`#2156`](https://github.com/France-ioi/AlgoreaFrontend/pull/2156)
- add more robustness to task tab display [`#2155`](https://github.com/France-ioi/AlgoreaFrontend/pull/2155)
- Task stats [`#2154`](https://github.com/France-ioi/AlgoreaFrontend/pull/2154)

## [v2.75.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.74.5...v2.75.0) - 2026-04-08

- implement task session reporting to sls [`#2153`](https://github.com/France-ioi/AlgoreaFrontend/pull/2153)
- Community stats [`#2152`](https://github.com/France-ioi/AlgoreaFrontend/pull/2152)
- Feature/angular update to v21 [`#2146`](https://github.com/France-ioi/AlgoreaFrontend/pull/2146)

## [v2.74.5](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.74.4...v2.74.5) - 2026-04-01

- Allow slow task loading [`#2150`](https://github.com/France-ioi/AlgoreaFrontend/pull/2150)
- fix the circular dependencies issues which related to the item store [`#2151`](https://github.com/France-ioi/AlgoreaFrontend/pull/2151)

## [v2.74.4](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.74.3...v2.74.4) - 2026-03-31

- allow to disable community page completely (the new default) [`#2149`](https://github.com/France-ioi/AlgoreaFrontend/pull/2149)

## [v2.74.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.74.2...v2.74.3) - 2026-03-30

- Fix loadmore then refresh [`#2148`](https://github.com/France-ioi/AlgoreaFrontend/pull/2148)

## [v2.74.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.74.1...v2.74.2) - 2026-03-30

- do not show the community thread if the forum is not enabled [`#2147`](https://github.com/France-ioi/AlgoreaFrontend/pull/2147)
- fix: participant progress page should use the observed user when observing [`#2144`](https://github.com/France-ioi/AlgoreaFrontend/pull/2144)
- Migration/di to inject 5 [`#2142`](https://github.com/France-ioi/AlgoreaFrontend/pull/2142)

## [v2.74.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.74.0...v2.74.1) - 2026-03-16

- bugfix: support for null profile [`#2143`](https://github.com/France-ioi/AlgoreaFrontend/pull/2143)

## [v2.74.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.73.0...v2.74.0) - 2026-03-12

- Allow community page by url [`#2141`](https://github.com/France-ioi/AlgoreaFrontend/pull/2141)
- fix the NG0100 issue on community and group pages [`#2140`](https://github.com/France-ioi/AlgoreaFrontend/pull/2140)
- handle properly relative time everywhere in the project with an automatic update without too much cost on UI [`#2139`](https://github.com/France-ioi/AlgoreaFrontend/pull/2139)
- Community page [`#2138`](https://github.com/France-ioi/AlgoreaFrontend/pull/2138)
- ignore safely notifications which are invalid [`#2137`](https://github.com/France-ioi/AlgoreaFrontend/pull/2137)

## [v2.73.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.72.0...v2.73.0) - 2026-03-03

- remove the link in the thread panel header and all its logic to nav to previous content [`#2136`](https://github.com/France-ioi/AlgoreaFrontend/pull/2136)
- User link actions [`#2133`](https://github.com/France-ioi/AlgoreaFrontend/pull/2133)
- fix user progress not showing on observation [`#2135`](https://github.com/France-ioi/AlgoreaFrontend/pull/2135)
- adapt the item log top sentence [`#2134`](https://github.com/France-ioi/AlgoreaFrontend/pull/2134)
- Observation improve answer preview [`#2132`](https://github.com/France-ioi/AlgoreaFrontend/pull/2132)

## [v2.72.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.71.0...v2.72.0) - 2026-03-02

- allow 'profile' not to be provided in the current user service [`#2131`](https://github.com/France-ioi/AlgoreaFrontend/pull/2131)
- add an info card when children are hidden but the left menu is hidden [`#2130`](https://github.com/France-ioi/AlgoreaFrontend/pull/2130)
- support for 'Hide' as an item children layout [`#2129`](https://github.com/France-ioi/AlgoreaFrontend/pull/2129)
- improve display of the add group component inside the page [`#2127`](https://github.com/France-ioi/AlgoreaFrontend/pull/2127)
- trim group code which are entered [`#2128`](https://github.com/France-ioi/AlgoreaFrontend/pull/2128)

## [v2.71.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.70.3...v2.71.0) - 2026-02-26

- Forum thread assign to others [`#2126`](https://github.com/France-ioi/AlgoreaFrontend/pull/2126)
- display the thread top indicator on top on the messages [`#2125`](https://github.com/France-ioi/AlgoreaFrontend/pull/2125)
- add, in the thread panel header, information that the thread is about the current user when we are observing [`#2124`](https://github.com/France-ioi/AlgoreaFrontend/pull/2124)

## [v2.70.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.70.2...v2.70.3) - 2026-02-25

- use relative time in thread lists [`#2123`](https://github.com/France-ioi/AlgoreaFrontend/pull/2123)
- Restricted content design [`#2121`](https://github.com/France-ioi/AlgoreaFrontend/pull/2121)
- fix broken 'reload answer' [`#2122`](https://github.com/France-ioi/AlgoreaFrontend/pull/2122)

## [v2.70.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.70.1...v2.70.2) - 2026-02-25

- Fix disable notif effects when notif disabled [`#2120`](https://github.com/France-ioi/AlgoreaFrontend/pull/2120)

## [v2.70.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.70.0...v2.70.1) - 2026-02-24

- Improve progress grid [`#2119`](https://github.com/France-ioi/AlgoreaFrontend/pull/2119)

## [v2.70.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.69.1...v2.70.0) - 2026-02-23

- after login, redirect to the current page (not to home page) [`#2118`](https://github.com/France-ioi/AlgoreaFrontend/pull/2118)

## [v2.69.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.69.0...v2.69.1) - 2026-02-18

- report navigation as generic events [`#2117`](https://github.com/France-ioi/AlgoreaFrontend/pull/2117)

## [v2.69.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.68.0...v2.69.0) - 2026-02-18

- Forum: reorganize the navigation around the forum [`#2113`](https://github.com/France-ioi/AlgoreaFrontend/pull/2113)

## [v2.68.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.67.1...v2.68.0) - 2026-02-18

- new design for the top right login button [`#2116`](https://github.com/France-ioi/AlgoreaFrontend/pull/2116)
- Proper login-wall screen [`#2115`](https://github.com/France-ioi/AlgoreaFrontend/pull/2115)

## [v2.67.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.67.0...v2.67.1) - 2026-02-13

- bugfix: login button stays "disabled" on nav back [`#2114`](https://github.com/France-ioi/AlgoreaFrontend/pull/2114)
- Migration/di to inject 4 [`#2112`](https://github.com/France-ioi/AlgoreaFrontend/pull/2112)

## [v2.67.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.66.0...v2.67.0) - 2026-02-05

- improve config loading [`#2111`](https://github.com/France-ioi/AlgoreaFrontend/pull/2111)
- Forum right panel: improve loading and error styles [`#2110`](https://github.com/France-ioi/AlgoreaFrontend/pull/2110)
- fix the notification button not showing in deployment [`#2109`](https://github.com/France-ioi/AlgoreaFrontend/pull/2109)
- Notification panel [`#2108`](https://github.com/France-ioi/AlgoreaFrontend/pull/2108)
- Migration/di to inject 3 [`#2107`](https://github.com/France-ioi/AlgoreaFrontend/pull/2107)
- Migrates di to inject for groups module [`#2106`](https://github.com/France-ioi/AlgoreaFrontend/pull/2106)
- Migrates di to inject for items module [`#2105`](https://github.com/France-ioi/AlgoreaFrontend/pull/2105)
- Migration/required inputs [`#2104`](https://github.com/France-ioi/AlgoreaFrontend/pull/2104)
- Handle live submissions [`#2103`](https://github.com/France-ioi/AlgoreaFrontend/pull/2103)
- Update api paths [`#2102`](https://github.com/France-ioi/AlgoreaFrontend/pull/2102)
- fix the unsubscribe from thread [`#2101`](https://github.com/France-ioi/AlgoreaFrontend/pull/2101)
- get rid of browser warning [`#2100`](https://github.com/France-ioi/AlgoreaFrontend/pull/2100)
- Fixes Karma build issue, removes @angular-devkit package [`#2099`](https://github.com/France-ioi/AlgoreaFrontend/pull/2099)
- Removes deprecated allowSignalWrites [`#2097`](https://github.com/France-ioi/AlgoreaFrontend/pull/2097)
- Adds optionalChainNotNullable in tsconfig angular compile options [`#2096`](https://github.com/France-ioi/AlgoreaFrontend/pull/2096)
- Feature/compile opt unused imports [`#2095`](https://github.com/France-ioi/AlgoreaFrontend/pull/2095)
- Migration/fix template warnings [`#2094`](https://github.com/France-ioi/AlgoreaFrontend/pull/2094)
- Migration/remove unused deps [`#2092`](https://github.com/France-ioi/AlgoreaFrontend/pull/2092)
- Migrates to new sass module system [`#2091`](https://github.com/France-ioi/AlgoreaFrontend/pull/2091)
- Migration/control flow 4 [`#2090`](https://github.com/France-ioi/AlgoreaFrontend/pull/2090)
- fetch the identity token to authenticate the WS connection [`#2089`](https://github.com/France-ioi/AlgoreaFrontend/pull/2089)
- Migrates control flows for items folder [`#2084`](https://github.com/France-ioi/AlgoreaFrontend/pull/2084)
- Migration/control flow 2 [`#2083`](https://github.com/France-ioi/AlgoreaFrontend/pull/2083)
- Migrates control flows for containers folder [`#2082`](https://github.com/France-ioi/AlgoreaFrontend/pull/2082)
- Fixes after checked and NG0950 issues [`#2081`](https://github.com/France-ioi/AlgoreaFrontend/pull/2081)
- Angular update v18=&gt;v20 [`#2073`](https://github.com/France-ioi/AlgoreaFrontend/pull/2073)
- Migrate to the new profile service api [`#2063`](https://github.com/France-ioi/AlgoreaFrontend/pull/2063)
- Fix forum string reorg [`#2060`](https://github.com/France-ioi/AlgoreaFrontend/pull/2060)

## [v2.66.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.65.0...v2.66.0) - 2026-01-06

- Removes primeng lib [`#2071`](https://github.com/France-ioi/AlgoreaFrontend/pull/2071)
- Migration UI/toast [`#2070`](https://github.com/France-ioi/AlgoreaFrontend/pull/2070)
- Replaces primeng tooltip with custom one in thread component [`#2069`](https://github.com/France-ioi/AlgoreaFrontend/pull/2069)
- Migration UI/tooltip 2 [`#2068`](https://github.com/France-ioi/AlgoreaFrontend/pull/2068)
- Adds custom tooltip component [`#2067`](https://github.com/France-ioi/AlgoreaFrontend/pull/2067)
- Migration UI/remove unused imports [`#2066`](https://github.com/France-ioi/AlgoreaFrontend/pull/2066)
- Migration UI/save before unload dialog [`#2065`](https://github.com/France-ioi/AlgoreaFrontend/pull/2065)
- Replaces manager permission dialog with angular cdk in group manager … [`#2062`](https://github.com/France-ioi/AlgoreaFrontend/pull/2062)
- Changes modal title param name [`#2064`](https://github.com/France-ioi/AlgoreaFrontend/pull/2064)
- hide attribute which are not currently supported [`#2061`](https://github.com/France-ioi/AlgoreaFrontend/pull/2061)
- Replaces unlocked items modal with angular cdk in item display [`#2058`](https://github.com/France-ioi/AlgoreaFrontend/pull/2058)
- Replaces language mismatch modal with angular cdk modal [`#2057`](https://github.com/France-ioi/AlgoreaFrontend/pull/2057)
- Migration UI/permissions edit dialog 2 [`#2056`](https://github.com/France-ioi/AlgoreaFrontend/pull/2056)
- Replaces permissions edit dialog with angular cdk in group progress grid [`#2055`](https://github.com/France-ioi/AlgoreaFrontend/pull/2055)
- Replaces propagation advanced configuration dialog with angular cdk i… [`#2053`](https://github.com/France-ioi/AlgoreaFrontend/pull/2053)
- Bump js-yaml from 4.1.0 to 4.1.1 [`#2042`](https://github.com/France-ioi/AlgoreaFrontend/pull/2042)
- Bump node-forge from 1.3.1 to 1.3.2 [`#2050`](https://github.com/France-ioi/AlgoreaFrontend/pull/2050)
- migrate zod 3 -&gt; 4 [`#2054`](https://github.com/France-ioi/AlgoreaFrontend/pull/2054)
- Fix: display the score ring in the top bar even when there is no current result [`#2047`](https://github.com/France-ioi/AlgoreaFrontend/pull/2047)
- Replaces confirm approval dialog with custom one in group edit [`#2052`](https://github.com/France-ioi/AlgoreaFrontend/pull/2052)
- time-limited content: hide content at the end [`#2046`](https://github.com/France-ioi/AlgoreaFrontend/pull/2046)
- Adds more space into notification modal [`#2048`](https://github.com/France-ioi/AlgoreaFrontend/pull/2048)
- Migration UI/join confirmation dialog 2 [`#2049`](https://github.com/France-ioi/AlgoreaFrontend/pull/2049)
- Replaces primeng dialog with custom one in time limited content end [`#2045`](https://github.com/France-ioi/AlgoreaFrontend/pull/2045)
- Replaces join group confirmation dialog with custom one in user group… [`#2044`](https://github.com/France-ioi/AlgoreaFrontend/pull/2044)
- Replaces primeng dialog with custom one in group obs error [`#2043`](https://github.com/France-ioi/AlgoreaFrontend/pull/2043)
- Removes primeng dialog with custom one in fatal error [`#2037`](https://github.com/France-ioi/AlgoreaFrontend/pull/2037)

## [v2.65.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.64.0...v2.65.0) - 2025-11-13

- fix the row 'noScore' and not the one from the top chapter [`#2041`](https://github.com/France-ioi/AlgoreaFrontend/pull/2041)
- make sure clicking on a solution link navigates to the task solution [`#2040`](https://github.com/France-ioi/AlgoreaFrontend/pull/2040)
- Fix: use the new backend service for logs in threads [`#2039`](https://github.com/France-ioi/AlgoreaFrontend/pull/2039)
- Time limited content: handle end [`#2035`](https://github.com/France-ioi/AlgoreaFrontend/pull/2035)
- Migration UI/remove primeng table [`#2036`](https://github.com/France-ioi/AlgoreaFrontend/pull/2036)
- Replaces primeng table with custom one in group progress grid [`#2034`](https://github.com/France-ioi/AlgoreaFrontend/pull/2034)
- Migration UI/group manager list [`#2032`](https://github.com/France-ioi/AlgoreaFrontend/pull/2032)

## [v2.64.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.63.2...v2.64.0) - 2025-10-31

- Fixes group indicator styles [`#2031`](https://github.com/France-ioi/AlgoreaFrontend/pull/2031)
- Replaces primeng table with custom one in member list [`#2030`](https://github.com/France-ioi/AlgoreaFrontend/pull/2030)
- Replaces primeng table with custom one in user joined group list [`#2029`](https://github.com/France-ioi/AlgoreaFrontend/pull/2029)
- Replaces primeng table with custom one in user group invitations, add… [`#2027`](https://github.com/France-ioi/AlgoreaFrontend/pull/2027)
- Fixes lost changes e2e [`#2028`](https://github.com/France-ioi/AlgoreaFrontend/pull/2028)
- Replaces primeng table with custom one in chapter user progress compo… [`#2026`](https://github.com/France-ioi/AlgoreaFrontend/pull/2026)
- Replaces primeng table with custom one in item forum component [`#2025`](https://github.com/France-ioi/AlgoreaFrontend/pull/2025)
- Replaces primeng table with custom one in managed group list [`#2023`](https://github.com/France-ioi/AlgoreaFrontend/pull/2023)
- Forum: major refactoring [`#2019`](https://github.com/France-ioi/AlgoreaFrontend/pull/2019)
- Allows to set default language tag for item [`#2017`](https://github.com/France-ioi/AlgoreaFrontend/pull/2017)

## [v2.63.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.63.1...v2.63.2) - 2025-10-15

- allow bluetooth for tasks [`#2022`](https://github.com/France-ioi/AlgoreaFrontend/pull/2022)
- Feature/allow remove item translation [`#2015`](https://github.com/France-ioi/AlgoreaFrontend/pull/2015)

## [v2.63.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.63.0...v2.63.1) - 2025-10-14

- Release 2.63.1 [`9b43e72`](https://github.com/France-ioi/AlgoreaFrontend/commit/9b43e72435f620121fa905ab833083b2943f7e88)

## [v2.63.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.62.1...v2.63.0) - 2025-10-14

- Improves style of neighbor buttons [`#2021`](https://github.com/France-ioi/AlgoreaFrontend/pull/2021)
- Forum: do not refetch item information when we already have it [`#2013`](https://github.com/France-ioi/AlgoreaFrontend/pull/2013)
- Replaces primeng table with custom one in item extra time for descend… [`#2018`](https://github.com/France-ioi/AlgoreaFrontend/pull/2018)
- Adds disabled state for login button [`#2016`](https://github.com/France-ioi/AlgoreaFrontend/pull/2016)

## [v2.62.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.62.0...v2.62.1) - 2025-10-06

- Fixes bug with image url on item edit page [`#2014`](https://github.com/France-ioi/AlgoreaFrontend/pull/2014)
- Info about invitation on group page [`#2007`](https://github.com/France-ioi/AlgoreaFrontend/pull/2007)
- Fix: forum 3rd tab is empty when there is no request [`#2012`](https://github.com/France-ioi/AlgoreaFrontend/pull/2012)
- Fix forum issues [`#2011`](https://github.com/France-ioi/AlgoreaFrontend/pull/2011)
- fix: keep observation while using the breaadcrumbs [`#2008`](https://github.com/France-ioi/AlgoreaFrontend/pull/2008)
- Replaces primeng table with custom one in item children edit list [`#2005`](https://github.com/France-ioi/AlgoreaFrontend/pull/2005)
- Show what group can view/edit personal info of a user [`#2006`](https://github.com/France-ioi/AlgoreaFrontend/pull/2006)
- Membership list show approvals [`#2004`](https://github.com/France-ioi/AlgoreaFrontend/pull/2004)
- add short explanation for adding subgroups [`#2003`](https://github.com/France-ioi/AlgoreaFrontend/pull/2003)

## [v2.62.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.61.1...v2.62.0) - 2025-09-18

- clicking "view answer" should show "solve" task tab when available [`#2002`](https://github.com/France-ioi/AlgoreaFrontend/pull/2002)
- display the answer author indicator on all task tabs [`#2001`](https://github.com/France-ioi/AlgoreaFrontend/pull/2001)
- bugfix: change the current forum thread if we load an answer [`#1811`](https://github.com/France-ioi/AlgoreaFrontend/pull/1811)
- on narrow screen, when only the left menu is displayed, hide the menu when selecting the 'join' or 'manage' button [`#1999`](https://github.com/France-ioi/AlgoreaFrontend/pull/1999)
- Replaces primeng table with custome one in group log view [`#2000`](https://github.com/France-ioi/AlgoreaFrontend/pull/2000)
- Replaces primeng table with custom one in item log view [`#1995`](https://github.com/France-ioi/AlgoreaFrontend/pull/1995)

## [v2.61.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.61.0...v2.61.1) - 2025-09-12

- improve the way we deal with navigation state [`#1992`](https://github.com/France-ioi/AlgoreaFrontend/pull/1992)
- use the app language as default string language for items [`#1996`](https://github.com/France-ioi/AlgoreaFrontend/pull/1996)

## [v2.61.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.60.8...v2.61.0) - 2025-09-11

- Fix bug on item state [`#1993`](https://github.com/France-ioi/AlgoreaFrontend/pull/1993)
- Item log view fixes [`#1994`](https://github.com/France-ioi/AlgoreaFrontend/pull/1994)
- Observation in item route [`#1957`](https://github.com/France-ioi/AlgoreaFrontend/pull/1957)
- Improves thumbnails in chapter children component [`#1991`](https://github.com/France-ioi/AlgoreaFrontend/pull/1991)

## [v2.60.8](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.60.7...v2.60.8) - 2025-09-02

- fix: enter service call failing if item at root [`#1990`](https://github.com/France-ioi/AlgoreaFrontend/pull/1990)
- Feature/remove unused imports [`#1988`](https://github.com/France-ioi/AlgoreaFrontend/pull/1988)
- Fixes issue with more than 2 translates in config [`#1987`](https://github.com/France-ioi/AlgoreaFrontend/pull/1987)

## [v2.60.7](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.60.6...v2.60.7) - 2025-08-29

- Release 2.60.7 [`a56dcba`](https://github.com/France-ioi/AlgoreaFrontend/commit/a56dcba17de5cab0fbb35298a56c375676e6d4f6)
- try to have version trigger the fetch translations [`091f095`](https://github.com/France-ioi/AlgoreaFrontend/commit/091f095a05ea3d607cd15d262feddc3f2120787c)

## [v2.60.6](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.60.5...v2.60.6) - 2025-08-29

- Release 2.60.6 [`d716650`](https://github.com/France-ioi/AlgoreaFrontend/commit/d716650d9042707cf44aa2b4d34e6d3eccc62355)
- another try to fix the circleci for version matrices [`6a7d091`](https://github.com/France-ioi/AlgoreaFrontend/commit/6a7d091b121338eb4b3480ba5c60a22be472e29b)

## [v2.60.5](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.60.4...v2.60.5) - 2025-08-29

- fix circle config error for matrix job [`afca6b0`](https://github.com/France-ioi/AlgoreaFrontend/commit/afca6b0360991a5b2bbd6bec8ac8c1dbf3f03833)
- Release 2.60.5 [`bb94237`](https://github.com/France-ioi/AlgoreaFrontend/commit/bb9423746b7359809c571cab903b52a3b2737215)

## [v2.60.4](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.60.3...v2.60.4) - 2025-08-29

- fix the i18n CI workflow [`#1986`](https://github.com/France-ioi/AlgoreaFrontend/pull/1986)

## [v2.60.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.60.2...v2.60.3) - 2025-08-29

- Localize app to German and Italian [`#1984`](https://github.com/France-ioi/AlgoreaFrontend/pull/1984)

## [v2.60.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.60.1...v2.60.2) - 2025-08-29

- fix text + translation related to the item translation system [`#1981`](https://github.com/France-ioi/AlgoreaFrontend/pull/1981)

## [v2.60.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.60.0...v2.60.1) - 2025-08-21

- Group header txt improvement [`#1980`](https://github.com/France-ioi/AlgoreaFrontend/pull/1980)
- Fixes deleting item flow [`#1979`](https://github.com/France-ioi/AlgoreaFrontend/pull/1979)
- Migration UI/other overlay [`#1975`](https://github.com/France-ioi/AlgoreaFrontend/pull/1975)

## [v2.60.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.59.2...v2.60.0) - 2025-08-21

- Feature/allow translating item titles and descriptions [`#1978`](https://github.com/France-ioi/AlgoreaFrontend/pull/1978)

## [v2.59.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.59.1...v2.59.2) - 2025-08-18

- Release 2.59.2 [`b0ae077`](https://github.com/France-ioi/AlgoreaFrontend/commit/b0ae077c1123887b5c805ad0376be7602ca88c54)
- restore the tag filter for deployment [`cabc46c`](https://github.com/France-ioi/AlgoreaFrontend/commit/cabc46c5d0ab14f6749fe4275cbd1ea163406a74)
- fix path in build version [`d6ab5b2`](https://github.com/France-ioi/AlgoreaFrontend/commit/d6ab5b2cde3411b3ee1072a81fea8a0746df5ba1)

## [v2.59.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.59.0...v2.59.1) - 2025-08-18

- Release 2.59.1 [`f9ea2de`](https://github.com/France-ioi/AlgoreaFrontend/commit/f9ea2de6a264fc47649c8b8a13489aa2ffd47182)
- fix: build/deploy version on tags [`2bc811e`](https://github.com/France-ioi/AlgoreaFrontend/commit/2bc811e8588defdd70afc0f4832b05b40f8cf114)

## [v2.59.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.58.7...v2.59.0) - 2025-08-18

- Replaces path suggestion primeng overlay with cdk overlay [`#1974`](https://github.com/France-ioi/AlgoreaFrontend/pull/1974)
- define a new theme with a specific font (thymio) [`#1976`](https://github.com/France-ioi/AlgoreaFrontend/pull/1976)
- change ops: publish versions with circleci [`#1968`](https://github.com/France-ioi/AlgoreaFrontend/pull/1968)
- Replaces p-tree with cdk tree component [`#1973`](https://github.com/France-ioi/AlgoreaFrontend/pull/1973)
- Replaces primeng mask with ngx mask [`#1969`](https://github.com/France-ioi/AlgoreaFrontend/pull/1969)
- Replaces input number with custom component [`#1972`](https://github.com/France-ioi/AlgoreaFrontend/pull/1972)
- Fixes extra calls of ng changes in item edit wrapper component [`#1967`](https://github.com/France-ioi/AlgoreaFrontend/pull/1967)
- Migration UI/selector [`#1966`](https://github.com/France-ioi/AlgoreaFrontend/pull/1966)

## [v2.58.7](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.58.6...v2.58.7) - 2025-07-09

- add a customizable attribute to allow replaing the fonts [`c0ea105`](https://github.com/France-ioi/AlgoreaFrontend/commit/c0ea105390b82fb41ad93a0b92f020ff0edc8794)

## [v2.58.6](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.58.5...v2.58.6) - 2025-07-09

## [v2.58.5](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.58.4...v2.58.5) - 2025-07-09

- publish versions with circleci [`7ebb12a`](https://github.com/France-ioi/AlgoreaFrontend/commit/7ebb12a86c654532073d0102bcff2f0871789a3e)
- fix [`a6d6ade`](https://github.com/France-ioi/AlgoreaFrontend/commit/a6d6ade4daa5134790c86859983fc1596bcabec5)

## [v2.58.4](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.58.3...v2.58.4) - 2025-06-30

- update font for probabl theme [`#1965`](https://github.com/France-ioi/AlgoreaFrontend/pull/1965)

## [v2.58.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.58.2...v2.58.3) - 2025-06-27

- locked content: add specific message for content with prerequisites and temp users [`#1962`](https://github.com/France-ioi/AlgoreaFrontend/pull/1962)

## [v2.58.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.58.1...v2.58.2) - 2025-06-26

- does not init the current thread state when forum is disabled [`#1961`](https://github.com/France-ioi/AlgoreaFrontend/pull/1961)

## [v2.58.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.58.0...v2.58.1) - 2025-06-26

- do not treat forum effects when forum is disabled [`#1960`](https://github.com/France-ioi/AlgoreaFrontend/pull/1960)
- Adds e2e tests for left menu tabs visibility [`#1955`](https://github.com/France-ioi/AlgoreaFrontend/pull/1955)

## [v2.58.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.57.2...v2.58.0) - 2025-06-24

- Pbl theme [`#1959`](https://github.com/France-ioi/AlgoreaFrontend/pull/1959)
- add an intro to item log view [`#1958`](https://github.com/France-ioi/AlgoreaFrontend/pull/1958)

## [v2.57.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.57.1...v2.57.2) - 2025-06-17

- support for showToUserIds config for groups and skills [`#1954`](https://github.com/France-ioi/AlgoreaFrontend/pull/1954)
- Migration UI/confirmation diglog rebased [`#1953`](https://github.com/France-ioi/AlgoreaFrontend/pull/1953)

## [v2.57.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.57.0...v2.57.1) - 2025-06-17

- Reorg files related to config [`#1952`](https://github.com/France-ioi/AlgoreaFrontend/pull/1952)
- disable sentry on non crash reporting communications [`#1951`](https://github.com/France-ioi/AlgoreaFrontend/pull/1951)
- allow disabling the left nav 'groups' tab and content [`#1949`](https://github.com/France-ioi/AlgoreaFrontend/pull/1949)

## [v2.57.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.56.1...v2.57.0) - 2025-06-12

- Fix the caching problem with the left menu. [`#1948`](https://github.com/France-ioi/AlgoreaFrontend/pull/1948)
- merge current user page with other's user page. Adapt content. [`#1946`](https://github.com/France-ioi/AlgoreaFrontend/pull/1946)
- allow forumServerUrl not to be set [`#1945`](https://github.com/France-ioi/AlgoreaFrontend/pull/1945)
- Fixes redirect for remove item flow [`#1944`](https://github.com/France-ioi/AlgoreaFrontend/pull/1944)
- Migration UI/confirmation modal 2 [`#1940`](https://github.com/France-ioi/AlgoreaFrontend/pull/1940)
- Fix invalid alias [`#1943`](https://github.com/France-ioi/AlgoreaFrontend/pull/1943)
- Add ancestors to group manager table [`#1941`](https://github.com/France-ioi/AlgoreaFrontend/pull/1941)
- Group type reorg [`#1939`](https://github.com/France-ioi/AlgoreaFrontend/pull/1939)
- Replace entirely io-ts by zod [`#1938`](https://github.com/France-ioi/AlgoreaFrontend/pull/1938)
- Managers improvements [`#1937`](https://github.com/France-ioi/AlgoreaFrontend/pull/1937)
- bump node version to v22.16 [`#1936`](https://github.com/France-ioi/AlgoreaFrontend/pull/1936)

## [v2.56.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.56.0...v2.56.1) - 2025-06-04

- fix the client_id which is passed to the login module for updating profile [`#1935`](https://github.com/France-ioi/AlgoreaFrontend/pull/1935)
- fix explanation text for is-owner which was unclear and grammatically wrong [`#1934`](https://github.com/France-ioi/AlgoreaFrontend/pull/1934)
- remove (unused) attribute which will change name in a future release of the backend [`#1933`](https://github.com/France-ioi/AlgoreaFrontend/pull/1933)

## [v2.56.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.55.1...v2.56.0) - 2025-06-02

- Load  the error handler earlier so that it can report injection errors (such as config loading error) [`#1932`](https://github.com/France-ioi/AlgoreaFrontend/pull/1932)
- Adds confirmation modal component, replaces it in joined group list [`#1929`](https://github.com/France-ioi/AlgoreaFrontend/pull/1929)
- allow hiding left menu tabs [`#1931`](https://github.com/France-ioi/AlgoreaFrontend/pull/1931)

## [v2.55.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.55.0...v2.55.1) - 2025-05-27

- Extract the configuration out of built app [`#1930`](https://github.com/France-ioi/AlgoreaFrontend/pull/1930)

## [v2.55.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.54.0...v2.55.0) - 2025-05-22

- Fixes propagation selection issue [`#1928`](https://github.com/France-ioi/AlgoreaFrontend/pull/1928)
- Adds update extra time for a group feature [`#1927`](https://github.com/France-ioi/AlgoreaFrontend/pull/1927)

## [v2.54.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.53.0...v2.54.0) - 2025-05-15

- Replaces i18n select with ICU supported select [`#1926`](https://github.com/France-ioi/AlgoreaFrontend/pull/1926)
- Adds input for add extra time in item [`#1922`](https://github.com/France-ioi/AlgoreaFrontend/pull/1922)
- Adds propagation advanced configuration [`#1921`](https://github.com/France-ioi/AlgoreaFrontend/pull/1921)
- fix the intro text which was quite wrong [`#1924`](https://github.com/France-ioi/AlgoreaFrontend/pull/1924)

## [v2.53.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.52.4...v2.53.0) - 2025-04-04

- Allow setting logo in left header [`#1920`](https://github.com/France-ioi/AlgoreaFrontend/pull/1920)
- Replaces primeng textarea with standard element, adds auto resize dir… [`#1911`](https://github.com/France-ioi/AlgoreaFrontend/pull/1911)
- Bump cookie, socket.io and express [`#1890`](https://github.com/France-ioi/AlgoreaFrontend/pull/1890)
- Item route: minor improvement [`#1913`](https://github.com/France-ioi/AlgoreaFrontend/pull/1913)
- Adds e2e fixes [`#1918`](https://github.com/France-ioi/AlgoreaFrontend/pull/1918)
- Improves propagation menu [`#1914`](https://github.com/France-ioi/AlgoreaFrontend/pull/1914)
- remove unused code [`#1917`](https://github.com/France-ioi/AlgoreaFrontend/pull/1917)

## [v2.52.4](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.52.3...v2.52.4) - 2025-03-19

- ignore error: Failed to execute 'appendChild' on 'Node': Identifier ' change_ua' has already been declared [`#1910`](https://github.com/France-ioi/AlgoreaFrontend/pull/1910)
- Fix redundants call in nav menu [`#1893`](https://github.com/France-ioi/AlgoreaFrontend/pull/1893)
- improve logging for understanding the guard error (2) [`#1909`](https://github.com/France-ioi/AlgoreaFrontend/pull/1909)
- Replaces primeng switch with custom solution [`#1908`](https://github.com/France-ioi/AlgoreaFrontend/pull/1908)

## [v2.52.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.52.2...v2.52.3) - 2025-03-13

- add more debug info so that we can understand better crash reports [`#1907`](https://github.com/France-ioi/AlgoreaFrontend/pull/1907)
- Replaces primeng message with message info [`#1905`](https://github.com/France-ioi/AlgoreaFrontend/pull/1905)
- Replaces primeng tag with own html structure [`#1903`](https://github.com/France-ioi/AlgoreaFrontend/pull/1903)

## [v2.52.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.52.1...v2.52.2) - 2025-03-11

- Release 2.52.2 [`c1a625b`](https://github.com/France-ioi/AlgoreaFrontend/commit/c1a625bc45c1c2f2e264ae893e56e8a435bb6f74)
- fix version file gen [`7ada7a7`](https://github.com/France-ioi/AlgoreaFrontend/commit/7ada7a7479d568f7b39885a5eb61da5457a4ad4e)

## [v2.52.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.52.0...v2.52.1) - 2025-03-11

- Improves time pipe and tooltip [`#1901`](https://github.com/France-ioi/AlgoreaFrontend/pull/1901)
- Fixes scrolling in task [`#1900`](https://github.com/France-ioi/AlgoreaFrontend/pull/1900)
- Replaces primeng menu with angular cdk [`#1899`](https://github.com/France-ioi/AlgoreaFrontend/pull/1899)
- Adds ui page [`#1896`](https://github.com/France-ioi/AlgoreaFrontend/pull/1896)

## [v2.52.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.51.1...v2.52.0) - 2025-02-19

- Remove unused ui parts [`#1894`](https://github.com/France-ioi/AlgoreaFrontend/pull/1894)
- Improve perm texts [`#1895`](https://github.com/France-ioi/AlgoreaFrontend/pull/1895)
- Migration UI/buttons 3 [`#1892`](https://github.com/France-ioi/AlgoreaFrontend/pull/1892)
- Moves group progress into history tab [`#1891`](https://github.com/France-ioi/AlgoreaFrontend/pull/1891)

## [v2.51.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.51.0...v2.51.1) - 2025-02-17

- Migration UI/buttons 2 [`#1887`](https://github.com/France-ioi/AlgoreaFrontend/pull/1887)
- Updates ci browser tools [`#1888`](https://github.com/France-ioi/AlgoreaFrontend/pull/1888)
- Migration UI/buttons [`#1886`](https://github.com/France-ioi/AlgoreaFrontend/pull/1886)

## [v2.51.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.50.0...v2.51.0) - 2025-01-30

- Item route cleanup2 [`#1885`](https://github.com/France-ioi/AlgoreaFrontend/pull/1885)
- Item route cleanup [`#1884`](https://github.com/France-ioi/AlgoreaFrontend/pull/1884)
- Item type cleanup [`#1868`](https://github.com/France-ioi/AlgoreaFrontend/pull/1868)
- "Load answer as current" as a state [`#1865`](https://github.com/France-ioi/AlgoreaFrontend/pull/1865)
- Adds scroll for users progress table [`#1864`](https://github.com/France-ioi/AlgoreaFrontend/pull/1864)
- Adds e2e tests for unlocked items modal [`#1862`](https://github.com/France-ioi/AlgoreaFrontend/pull/1862)
- Removes scroll on unlocked items modal [`#1863`](https://github.com/France-ioi/AlgoreaFrontend/pull/1863)

## [v2.50.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.49.0...v2.50.0) - 2024-12-19

- Adds unlocked items dialog [`#1859`](https://github.com/France-ioi/AlgoreaFrontend/pull/1859)
- Adds icon for validated item of history [`#1856`](https://github.com/France-ioi/AlgoreaFrontend/pull/1856)
- Display feedback on content unlock  [`#1857`](https://github.com/France-ioi/AlgoreaFrontend/pull/1857)
- Feature/convert io into zod [`#1855`](https://github.com/France-ioi/AlgoreaFrontend/pull/1855)
- Refactor routes: Don't force id & path in routes [`#1854`](https://github.com/France-ioi/AlgoreaFrontend/pull/1854)
- Current content improvements (2) [`#1852`](https://github.com/France-ioi/AlgoreaFrontend/pull/1852)
- Feature/typescript improvements [`#1853`](https://github.com/France-ioi/AlgoreaFrontend/pull/1853)
- Renames input title param to caption in section header [`#1847`](https://github.com/France-ioi/AlgoreaFrontend/pull/1847)
- Adds padding for access code in item view [`#1846`](https://github.com/France-ioi/AlgoreaFrontend/pull/1846)
- Refactor current-content. First batch of changes. [`#1851`](https://github.com/France-ioi/AlgoreaFrontend/pull/1851)

## [v2.49.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.48.1...v2.49.0) - 2024-12-03

- "automatic" Observation on groups [`#1845`](https://github.com/France-ioi/AlgoreaFrontend/pull/1845)
- Creates common directive for show overflow by hover [`#1843`](https://github.com/France-ioi/AlgoreaFrontend/pull/1843)
- left menu: change page directly when changing tab [`#1844`](https://github.com/France-ioi/AlgoreaFrontend/pull/1844)

## [v2.48.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.48.0...v2.48.1) - 2024-11-28

- Fix group navigation when going to the mine/managed pages [`#1842`](https://github.com/France-ioi/AlgoreaFrontend/pull/1842)

## [v2.48.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.47.7...v2.48.0) - 2024-11-27

- Adds info messages for associated item [`#1818`](https://github.com/France-ioi/AlgoreaFrontend/pull/1818)
- "content" management refactoring [`#1832`](https://github.com/France-ioi/AlgoreaFrontend/pull/1832)
- Fixes e2e issues with input date [`#1840`](https://github.com/France-ioi/AlgoreaFrontend/pull/1840)
- E2e/left menu scroll to [`#1837`](https://github.com/France-ioi/AlgoreaFrontend/pull/1837)
- Changes root item id for e2e tests [`#1838`](https://github.com/France-ioi/AlgoreaFrontend/pull/1838)
- translate 'do you want to join the group' [`#1831`](https://github.com/France-ioi/AlgoreaFrontend/pull/1831)
- Adds empty content component [`#1836`](https://github.com/France-ioi/AlgoreaFrontend/pull/1836)
- Removes diacritical marks from search content [`#1835`](https://github.com/France-ioi/AlgoreaFrontend/pull/1835)
- Improves dot permissions ux [`#1834`](https://github.com/France-ioi/AlgoreaFrontend/pull/1834)
- Adds preview html content for a chapter [`#1830`](https://github.com/France-ioi/AlgoreaFrontend/pull/1830)

## [v2.47.7](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.47.6...v2.47.7) - 2024-11-12

- Answer handling improvements [`#1823`](https://github.com/France-ioi/AlgoreaFrontend/pull/1823)

## [v2.47.6](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.47.5...v2.47.6) - 2024-11-12

- Replaces native scrollbar with custom for group indicator [`#1826`](https://github.com/France-ioi/AlgoreaFrontend/pull/1826)
- Changes design for empty related activity [`#1825`](https://github.com/France-ioi/AlgoreaFrontend/pull/1825)
- Adds overflow param for message info, adds text overflow for observat… [`#1824`](https://github.com/France-ioi/AlgoreaFrontend/pull/1824)
- Adds quick grant view content [`#1808`](https://github.com/France-ioi/AlgoreaFrontend/pull/1808)
- Fixes urls in item routing e2e test [`#1828`](https://github.com/France-ioi/AlgoreaFrontend/pull/1828)

## [v2.47.5](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.47.4...v2.47.5) - 2024-10-21

- Changes approach for create e2e group, adds clean old e2e groups [`#1809`](https://github.com/France-ioi/AlgoreaFrontend/pull/1809)
- allow non-users (teams) in log view [`#1814`](https://github.com/France-ioi/AlgoreaFrontend/pull/1814)
- Crash reporting: avoid several dialog [`#1812`](https://github.com/France-ioi/AlgoreaFrontend/pull/1812)
- add some textual explanation about associated activity [`#1815`](https://github.com/France-ioi/AlgoreaFrontend/pull/1815)
- increase the save interval for answer-state [`#1816`](https://github.com/France-ioi/AlgoreaFrontend/pull/1816)
- Fixes join group by code e2e [`#1810`](https://github.com/France-ioi/AlgoreaFrontend/pull/1810)

## [v2.47.4](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.47.3...v2.47.4) - 2024-10-11

- fix tab handling 1803 and 1787 [`#1806`](https://github.com/France-ioi/AlgoreaFrontend/pull/1806)
- E2e tests/resources [`#1805`](https://github.com/France-ioi/AlgoreaFrontend/pull/1805)
- Move sentry init out of the main.ts file [`#1804`](https://github.com/France-ioi/AlgoreaFrontend/pull/1804)

## [v2.47.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.47.2...v2.47.3) - 2024-10-04

- revert PR #1787 as it prevents switching between task tabs [`#1803`](https://github.com/France-ioi/AlgoreaFrontend/pull/1803)
- Bump @sentry/browser and @sentry/angular [`#1801`](https://github.com/France-ioi/AlgoreaFrontend/pull/1801)

## [v2.47.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.47.1...v2.47.2) - 2024-10-03

- make sure we always subscribe to the answer init to reload it even if readonly [`#1802`](https://github.com/France-ioi/AlgoreaFrontend/pull/1802)

## [v2.47.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.47.0...v2.47.1) - 2024-10-01

- Fix too many redirections [`#1797`](https://github.com/France-ioi/AlgoreaFrontend/pull/1797)
- Adds link for subtitle [`#1800`](https://github.com/France-ioi/AlgoreaFrontend/pull/1800)
- Fixes preloading of fonts [`#1798`](https://github.com/France-ioi/AlgoreaFrontend/pull/1798)

## [v2.47.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.46.3...v2.47.0) - 2024-09-30

- Feature/group header sub title [`#1794`](https://github.com/France-ioi/AlgoreaFrontend/pull/1794)

## [v2.46.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.46.2...v2.46.3) - 2024-09-30

- extend the task-proxy timeout before failing on grade-answer call [`#1796`](https://github.com/France-ioi/AlgoreaFrontend/pull/1796)
- make sure primitive that cannot be converted as json (bigint, symbol, ... are printed if provided as error [`#1793`](https://github.com/France-ioi/AlgoreaFrontend/pull/1793)
- Adds supporting guard form changes for tabs [`#1787`](https://github.com/France-ioi/AlgoreaFrontend/pull/1787)
- Extra time tab [`#1791`](https://github.com/France-ioi/AlgoreaFrontend/pull/1791)
- Fixes data for e2e test cases [`#1792`](https://github.com/France-ioi/AlgoreaFrontend/pull/1792)
- Adds more permissions for display [`#1786`](https://github.com/France-ioi/AlgoreaFrontend/pull/1786)

## [v2.46.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.46.1...v2.46.2) - 2024-09-18

- do not error task loading if task was unable to load the answer [`#1785`](https://github.com/France-ioi/AlgoreaFrontend/pull/1785)
- Adds more info into progress popover [`#1777`](https://github.com/France-ioi/AlgoreaFrontend/pull/1777)
- Replaces datepicker with input date in item parameters [`#1784`](https://github.com/France-ioi/AlgoreaFrontend/pull/1784)
- Fix item deletion button which had multiple bugs [`#1783`](https://github.com/France-ioi/AlgoreaFrontend/pull/1783)
- Improves design of floating save buttons [`#1782`](https://github.com/France-ioi/AlgoreaFrontend/pull/1782)
- Bump serve-static and express [`#1778`](https://github.com/France-ioi/AlgoreaFrontend/pull/1778)
- convert the get-threads service to zod (and fix a error with null firstname/lastname) [`#1762`](https://github.com/France-ioi/AlgoreaFrontend/pull/1762)
- Better countdown by computing the offset between the frontend and the backend [`#1763`](https://github.com/France-ioi/AlgoreaFrontend/pull/1763)
- Small Improvements for the countdown [`#1772`](https://github.com/France-ioi/AlgoreaFrontend/pull/1772)

## [v2.46.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.46.0...v2.46.1) - 2024-09-12

- add sentry cli to dev deps [`d4a7e2b`](https://github.com/France-ioi/AlgoreaFrontend/commit/d4a7e2b460be418c7f3df7ca6b9a1e99f9ca34df)
- Release 2.46.1 [`380db1b`](https://github.com/France-ioi/AlgoreaFrontend/commit/380db1b0116950cf87f5059f038c9dcc9313fa1c)
- remove the heading 'v' in the version so that it is recognized as semver by sentry [`859cd75`](https://github.com/France-ioi/AlgoreaFrontend/commit/859cd754dd40d23060e53c3005c78eb49ba9a92c)

## [v2.46.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.45.2...v2.46.0) - 2024-09-11

- Handle chunk loading issue [`#1776`](https://github.com/France-ioi/AlgoreaFrontend/pull/1776)
- Adds can enter control in edit item permissions modal [`#1774`](https://github.com/France-ioi/AlgoreaFrontend/pull/1774)

## [v2.45.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.45.1...v2.45.2) - 2024-09-10

- Fix minor errors, early 09/2024 [`#1775`](https://github.com/France-ioi/AlgoreaFrontend/pull/1775)

## [v2.45.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.45.0...v2.45.1) - 2024-08-28

- translation to fr the new strings [`#1773`](https://github.com/France-ioi/AlgoreaFrontend/pull/1773)

## [v2.45.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.44.1...v2.45.0) - 2024-08-26

- fix wrong left menu visibily condition when skills not displayed [`#1766`](https://github.com/France-ioi/AlgoreaFrontend/pull/1766)
- Bugfix/empty content on the parameters page [`#1765`](https://github.com/France-ioi/AlgoreaFrontend/pull/1765)
- Fixes switch edit mode [`#1764`](https://github.com/France-ioi/AlgoreaFrontend/pull/1764)
- Handle explicit-entry activities [`#1758`](https://github.com/France-ioi/AlgoreaFrontend/pull/1758)
- Item-content cleanup [`#1757`](https://github.com/France-ioi/AlgoreaFrontend/pull/1757)
- Adds e2e tests for item content [`#1761`](https://github.com/France-ioi/AlgoreaFrontend/pull/1761)

## [v2.44.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.44.0...v2.44.1) - 2024-08-16

- Feature/update angular to v18 [`#1755`](https://github.com/France-ioi/AlgoreaFrontend/pull/1755)

## [v2.44.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.43.1...v2.44.0) - 2024-08-14

- Changes design for sub skills edit mode, removes unused section compo… [`#1751`](https://github.com/France-ioi/AlgoreaFrontend/pull/1751)
- Removes unused titilliumweb fonts, adds preloading new fonts [`#1748`](https://github.com/France-ioi/AlgoreaFrontend/pull/1748)
- Get rid item datasource [`#1747`](https://github.com/France-ioi/AlgoreaFrontend/pull/1747)
- Feature/reorg my groups page [`#1741`](https://github.com/France-ioi/AlgoreaFrontend/pull/1741)

## [v2.43.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.43.0...v2.43.1) - 2024-08-08

- hotfix: make canWatchAnswer optional as specified in the API (but not correctly used so far) [`#1750`](https://github.com/France-ioi/AlgoreaFrontend/pull/1750)

## [v2.43.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.42.1...v2.43.0) - 2024-08-08

- hotfix API change: can_watch_item_answer -&gt; can_watch_answer [`#1749`](https://github.com/France-ioi/AlgoreaFrontend/pull/1749)
- move score patching to store [`#1746`](https://github.com/France-ioi/AlgoreaFrontend/pull/1746)
- Allows to see Groups tab for all users [`#1740`](https://github.com/France-ioi/AlgoreaFrontend/pull/1740)
- move item datasource logic into store [`#1727`](https://github.com/France-ioi/AlgoreaFrontend/pull/1727)
- Changes design for no visible chapter message [`#1743`](https://github.com/France-ioi/AlgoreaFrontend/pull/1743)
- Changes design for user progress table [`#1739`](https://github.com/France-ioi/AlgoreaFrontend/pull/1739)
- fix typo EN [`#1744`](https://github.com/France-ioi/AlgoreaFrontend/pull/1744)
- Changes design for item unlock access [`#1742`](https://github.com/France-ioi/AlgoreaFrontend/pull/1742)
- New design/progress access tooltip [`#1738`](https://github.com/France-ioi/AlgoreaFrontend/pull/1738)
- Fixes e2e tests [`#1737`](https://github.com/France-ioi/AlgoreaFrontend/pull/1737)

## [v2.42.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.42.0...v2.42.1) - 2024-07-25

- Increases clickable area for nav buttons in top bar [`#1732`](https://github.com/France-ioi/AlgoreaFrontend/pull/1732)
- Enables skip tests, removes extra timeouts [`#1733`](https://github.com/France-ioi/AlgoreaFrontend/pull/1733)
- Fix task unload [`#1734`](https://github.com/France-ioi/AlgoreaFrontend/pull/1734)
- Improves view/reload router link [`#1731`](https://github.com/France-ioi/AlgoreaFrontend/pull/1731)
- Feature/e2e fr version [`#1729`](https://github.com/France-ioi/AlgoreaFrontend/pull/1729)
- Fixes color for task url input [`#1730`](https://github.com/France-ioi/AlgoreaFrontend/pull/1730)
- Feature/accept invitation refresh list [`#1728`](https://github.com/France-ioi/AlgoreaFrontend/pull/1728)

## [v2.42.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.41.0...v2.42.0) - 2024-07-16

- Adds approval params in group invitations [`#1726`](https://github.com/France-ioi/AlgoreaFrontend/pull/1726)
- Adds approval params modal [`#1725`](https://github.com/France-ioi/AlgoreaFrontend/pull/1725)
- Adds modify password for other user [`#1723`](https://github.com/France-ioi/AlgoreaFrontend/pull/1723)
- Bump braces from 3.0.2 to 3.0.3 [`#1718`](https://github.com/France-ioi/AlgoreaFrontend/pull/1718)
- Removes unnecessary chain operator [`#1722`](https://github.com/France-ioi/AlgoreaFrontend/pull/1722)
- Adds personal data view for other user [`#1719`](https://github.com/France-ioi/AlgoreaFrontend/pull/1719)
- Improves empty children group logic [`#1717`](https://github.com/France-ioi/AlgoreaFrontend/pull/1717)
- Feature/join by code approvals [`#1716`](https://github.com/France-ioi/AlgoreaFrontend/pull/1716)

## [v2.41.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.40.2...v2.41.0) - 2024-06-14

- fix one error (crash) in fr translation format [`#1714`](https://github.com/France-ioi/AlgoreaFrontend/pull/1714)
- Removes unused fa icons preloading [`#1710`](https://github.com/France-ioi/AlgoreaFrontend/pull/1710)
- Fix e2e tests [`#1709`](https://github.com/France-ioi/AlgoreaFrontend/pull/1709)
- Fix e2e parallelism [`#1708`](https://github.com/France-ioi/AlgoreaFrontend/pull/1708)
- Removes duplicated groupApprovalsDecoder declaration [`#1707`](https://github.com/France-ioi/AlgoreaFrontend/pull/1707)
- Feature/group invitation explicit approval [`#1697`](https://github.com/France-ioi/AlgoreaFrontend/pull/1697)
- Feature/let managers edit approval setting of group part 1 [`#1696`](https://github.com/France-ioi/AlgoreaFrontend/pull/1696)
- Bugfix/e2e tests [`#1701`](https://github.com/France-ioi/AlgoreaFrontend/pull/1701)
- ignore new googletag error [`#1704`](https://github.com/France-ioi/AlgoreaFrontend/pull/1704)

## [v2.40.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.40.1...v2.40.2) - 2024-05-14

- Fix children grid test failure [`#1703`](https://github.com/France-ioi/AlgoreaFrontend/pull/1703)
- Fix load answer test [`#1702`](https://github.com/France-ioi/AlgoreaFrontend/pull/1702)
- Bump ejs from 3.1.9 to 3.1.10 [`#1698`](https://github.com/France-ioi/AlgoreaFrontend/pull/1698)
- Fixes translates for associated type [`#1699`](https://github.com/France-ioi/AlgoreaFrontend/pull/1699)

## [v2.40.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.40.0...v2.40.1) - 2024-05-10

- Release 2.40.1 [`b0b44b1`](https://github.com/France-ioi/AlgoreaFrontend/commit/b0b44b18cacd77696b0123219b2513355c3b9ae0)
- increase service timeouts [`7fc20a1`](https://github.com/France-ioi/AlgoreaFrontend/commit/7fc20a1994bc79d19bc76d2146964af2697cae34)

## [v2.40.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.39.5...v2.40.0) - 2024-04-22

- Reduces space for sub skills title [`#1695`](https://github.com/France-ioi/AlgoreaFrontend/pull/1695)
- Adds scroll into edit permissions modal [`#1692`](https://github.com/France-ioi/AlgoreaFrontend/pull/1692)
- Bump express from 4.18.2 to 4.19.2 [`#1691`](https://github.com/France-ioi/AlgoreaFrontend/pull/1691)
- Changes logic of user group invitations to single operation [`#1690`](https://github.com/France-ioi/AlgoreaFrontend/pull/1690)
- Item route improvements [`#1689`](https://github.com/France-ioi/AlgoreaFrontend/pull/1689)
- Bump follow-redirects from 1.15.4 to 1.15.6 [`#1684`](https://github.com/France-ioi/AlgoreaFrontend/pull/1684)
- Bump webpack-dev-middleware from 5.3.3 to 5.3.4 [`#1687`](https://github.com/France-ioi/AlgoreaFrontend/pull/1687)
- Item route in store [`#1688`](https://github.com/France-ioi/AlgoreaFrontend/pull/1688)
- Improves view answer logic for logs [`#1673`](https://github.com/France-ioi/AlgoreaFrontend/pull/1673)
- Feature/replace fortawesome icons [`#1676`](https://github.com/France-ioi/AlgoreaFrontend/pull/1676)
- Fixes confusing of naming for report error function [`#1674`](https://github.com/France-ioi/AlgoreaFrontend/pull/1674)
- Changes design for messages component [`#1668`](https://github.com/France-ioi/AlgoreaFrontend/pull/1668)
- Changes design for common confirm dialog [`#1666`](https://github.com/France-ioi/AlgoreaFrontend/pull/1666)
- Fixes bugs and tests for dependencies page [`#1667`](https://github.com/France-ioi/AlgoreaFrontend/pull/1667)
- Changes design for common popup [`#1662`](https://github.com/France-ioi/AlgoreaFrontend/pull/1662)
- reorg model files (and adapt imports) [`#1665`](https://github.com/France-ioi/AlgoreaFrontend/pull/1665)
- More services to zod (get item breadcrumb, item parents, results) [`#1664`](https://github.com/France-ioi/AlgoreaFrontend/pull/1664)
- Dependencies services to zod [`#1661`](https://github.com/France-ioi/AlgoreaFrontend/pull/1661)
- Use playwright instead of Cypress [`#1660`](https://github.com/France-ioi/AlgoreaFrontend/pull/1660)
- Bump ip from 1.1.8 to 1.1.9 [`#1655`](https://github.com/France-ioi/AlgoreaFrontend/pull/1655)
- Adds margin for edit permissions in task item [`#1659`](https://github.com/France-ioi/AlgoreaFrontend/pull/1659)
- Improves styles for remove item button [`#1658`](https://github.com/France-ioi/AlgoreaFrontend/pull/1658)
- Changes design for edit permissions [`#1654`](https://github.com/France-ioi/AlgoreaFrontend/pull/1654)
- Fixes tab logic for one tab in header [`#1653`](https://github.com/France-ioi/AlgoreaFrontend/pull/1653)
- Updates circleci/browser-tools [`#1656`](https://github.com/France-ioi/AlgoreaFrontend/pull/1656)
- Adds logic to load the thread components when visible [`#1652`](https://github.com/France-ioi/AlgoreaFrontend/pull/1652)
- convert get-item-children service to zod [`#1649`](https://github.com/France-ioi/AlgoreaFrontend/pull/1649)
- Adds improvements for user progress [`#1636`](https://github.com/France-ioi/AlgoreaFrontend/pull/1636)
- Adds path suggestion for add content search [`#1647`](https://github.com/France-ioi/AlgoreaFrontend/pull/1647)
- Changes design for permissions edit dialog [`#1641`](https://github.com/France-ioi/AlgoreaFrontend/pull/1641)

## [v2.39.5](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.39.4...v2.39.5) - 2024-02-13

- Fix: do trigger task config when there is no change [`#1645`](https://github.com/France-ioi/AlgoreaFrontend/pull/1645)
- Replace io-ts by zod [`#1642`](https://github.com/France-ioi/AlgoreaFrontend/pull/1642)
- Improves design for user indicator [`#1639`](https://github.com/France-ioi/AlgoreaFrontend/pull/1639)
- Improves design of load more button in table [`#1637`](https://github.com/France-ioi/AlgoreaFrontend/pull/1637)
- Changes design for group access page [`#1634`](https://github.com/France-ioi/AlgoreaFrontend/pull/1634)
- New design/group settings page [`#1632`](https://github.com/France-ioi/AlgoreaFrontend/pull/1632)
- User observation in top bar [`#1638`](https://github.com/France-ioi/AlgoreaFrontend/pull/1638)
- use isCurrentUser which is returned in the get-user service instead of user-session service [`#1635`](https://github.com/France-ioi/AlgoreaFrontend/pull/1635)
- User content breadcrumbs [`#1633`](https://github.com/France-ioi/AlgoreaFrontend/pull/1633)
- Move user content fetching into store [`#1631`](https://github.com/France-ioi/AlgoreaFrontend/pull/1631)
- Changes align for empty message [`#1629`](https://github.com/France-ioi/AlgoreaFrontend/pull/1629)
- Changes design for join group by code [`#1628`](https://github.com/France-ioi/AlgoreaFrontend/pull/1628)
- User-related reorganization [`#1630`](https://github.com/France-ioi/AlgoreaFrontend/pull/1630)
- Changes design for group join by code [`#1627`](https://github.com/France-ioi/AlgoreaFrontend/pull/1627)
- naming consistency between stores [`#1626`](https://github.com/France-ioi/AlgoreaFrontend/pull/1626)
- Move observation to ngrx store [`#1625`](https://github.com/France-ioi/AlgoreaFrontend/pull/1625)
- Changes design for invite users section [`#1623`](https://github.com/France-ioi/AlgoreaFrontend/pull/1623)
- Fixes empty message for pending invitations [`#1622`](https://github.com/France-ioi/AlgoreaFrontend/pull/1622)
- Fixes checkbox position for managers list [`#1621`](https://github.com/France-ioi/AlgoreaFrontend/pull/1621)
- Changes design for group add manager [`#1620`](https://github.com/France-ioi/AlgoreaFrontend/pull/1620)
- Changes design for group user invitations [`#1619`](https://github.com/France-ioi/AlgoreaFrontend/pull/1619)
- New design/item dependencies list [`#1615`](https://github.com/France-ioi/AlgoreaFrontend/pull/1615)
- Changes sort icon for member list table [`#1617`](https://github.com/France-ioi/AlgoreaFrontend/pull/1617)

## [v2.39.4](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.39.3...v2.39.4) - 2024-01-16

- Bump follow-redirects from 1.15.3 to 1.15.4 [`#1618`](https://github.com/France-ioi/AlgoreaFrontend/pull/1618)
- Changes design for add group section [`#1616`](https://github.com/France-ioi/AlgoreaFrontend/pull/1616)
- Fixes left menu for fr lang [`#1612`](https://github.com/France-ioi/AlgoreaFrontend/pull/1612)
- Changes design for access activity, replaces with new icons [`#1611`](https://github.com/France-ioi/AlgoreaFrontend/pull/1611)
- Changes design for task is not configured message [`#1613`](https://github.com/France-ioi/AlgoreaFrontend/pull/1613)
- Angular update to v17 [`#1610`](https://github.com/France-ioi/AlgoreaFrontend/pull/1610)
- Changes section for my groups and replaces new icons [`#1600`](https://github.com/France-ioi/AlgoreaFrontend/pull/1600)

## [v2.39.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.39.2...v2.39.3) - 2023-12-22

- Fixes ResizeObserver loop limit exceeded issue [`#1609`](https://github.com/France-ioi/AlgoreaFrontend/pull/1609)

## [v2.39.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.39.1...v2.39.2) - 2023-12-21

- Fixes tabs on item page [`#1606`](https://github.com/France-ioi/AlgoreaFrontend/pull/1606)
- Use user's locale for tasks [`#1607`](https://github.com/France-ioi/AlgoreaFrontend/pull/1607)
- Feature/profile pages [`#1605`](https://github.com/France-ioi/AlgoreaFrontend/pull/1605)
- New design/profile progress [`#1604`](https://github.com/France-ioi/AlgoreaFrontend/pull/1604)
- Changes design for no access message [`#1602`](https://github.com/France-ioi/AlgoreaFrontend/pull/1602)

## [v2.39.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.39.0...v2.39.1) - 2023-12-18

- Changes scrollbar in top bar [`#1599`](https://github.com/France-ioi/AlgoreaFrontend/pull/1599)

## [v2.39.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.38.1...v2.39.0) - 2023-12-14

- Replaces my groups caption with button [`#1594`](https://github.com/France-ioi/AlgoreaFrontend/pull/1594)
- Improves design for user settings page [`#1588`](https://github.com/France-ioi/AlgoreaFrontend/pull/1588)
- Opens a closed thread when posting the message [`#1554`](https://github.com/France-ioi/AlgoreaFrontend/pull/1554)
- Changes design for suggestion of activities, fixes retry bug [`#1587`](https://github.com/France-ioi/AlgoreaFrontend/pull/1587)
- Updates circleci/browser-tools [`#1598`](https://github.com/France-ioi/AlgoreaFrontend/pull/1598)
- fix a bug when a navigation happens immediately (case: an alias at the root) [`#1596`](https://github.com/France-ioi/AlgoreaFrontend/pull/1596)
- Adds focus on input when open the thread [`#1553`](https://github.com/France-ioi/AlgoreaFrontend/pull/1553)
- Bump axios from 1.5.0 to 1.6.1 [`#1550`](https://github.com/France-ioi/AlgoreaFrontend/pull/1550)
- Adds relative time format into forum messages [`#1552`](https://github.com/France-ioi/AlgoreaFrontend/pull/1552)
- Adds user participant indicator in thread [`#1551`](https://github.com/France-ioi/AlgoreaFrontend/pull/1551)
- Feature/answer author indicator improve myself [`#1542`](https://github.com/France-ioi/AlgoreaFrontend/pull/1542)
- Changes primeng tab menu with custom tabs [`#1549`](https://github.com/France-ioi/AlgoreaFrontend/pull/1549)

## [v2.38.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.38.0...v2.38.1) - 2023-11-09

- Fixes resize observer issue [`#1543`](https://github.com/France-ioi/AlgoreaFrontend/pull/1543)
- Forum: 3 fixes related with event synchronization between the backend and the forum [`#1540`](https://github.com/France-ioi/AlgoreaFrontend/pull/1540)
- Fix resubscribe on ws open [`#1541`](https://github.com/France-ioi/AlgoreaFrontend/pull/1541)
- Improve forum action name consistency [`#1539`](https://github.com/France-ioi/AlgoreaFrontend/pull/1539)
- Handle errors caused by token generation errors to prevent unhandled crashes [`#1538`](https://github.com/France-ioi/AlgoreaFrontend/pull/1538)
- Adds style for children edition table and menu overlay [`#1537`](https://github.com/France-ioi/AlgoreaFrontend/pull/1537)
- Rewrite forum logic into ngrx [`#1536`](https://github.com/France-ioi/AlgoreaFrontend/pull/1536)

## [v2.38.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.37.4...v2.38.0) - 2023-10-27

- Bump @babel/traverse from 7.22.17 to 7.23.2 [`#1529`](https://github.com/France-ioi/AlgoreaFrontend/pull/1529)
- Improves empty message for forum tab [`#1535`](https://github.com/France-ioi/AlgoreaFrontend/pull/1535)
- Changes approach for open and close right thread panel [`#1534`](https://github.com/France-ioi/AlgoreaFrontend/pull/1534)
- Changes approach for chapter progress tabs [`#1532`](https://github.com/France-ioi/AlgoreaFrontend/pull/1532)
- Adds message for thread without messages [`#1531`](https://github.com/France-ioi/AlgoreaFrontend/pull/1531)
- Feature/improve x ago dates [`#1512`](https://github.com/France-ioi/AlgoreaFrontend/pull/1512)
- add explanation of the file/dir structure in the readme [`#1526`](https://github.com/France-ioi/AlgoreaFrontend/pull/1526)

## [v2.37.4](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.37.3...v2.37.4) - 2023-10-13

- fix: avoid a race condition when the task was destroyed just before b… [`#1525`](https://github.com/France-ioi/AlgoreaFrontend/pull/1525)

## [v2.37.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.37.2...v2.37.3) - 2023-10-12

- Fixes and improves dropdown [`#1524`](https://github.com/France-ioi/AlgoreaFrontend/pull/1524)
- Fixes break lines for thread message [`#1516`](https://github.com/France-ioi/AlgoreaFrontend/pull/1516)
- catch tasktoken error so that it does crash the app [`#1522`](https://github.com/France-ioi/AlgoreaFrontend/pull/1522)
- Project file reorg [`#1520`](https://github.com/France-ioi/AlgoreaFrontend/pull/1520)

## [v2.37.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.37.1...v2.37.2) - 2023-10-10

- display an error on ws error to ease debugging [`#1519`](https://github.com/France-ioi/AlgoreaFrontend/pull/1519)

## [v2.37.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.37.0...v2.37.1) - 2023-10-10

- Bug fix: prevent WS unsubscription followed immediately by a subscription  [`#1518`](https://github.com/France-ioi/AlgoreaFrontend/pull/1518)

## [v2.37.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.36.0...v2.37.0) - 2023-10-10

- Adds focus on message field when open the thread [`#1517`](https://github.com/France-ioi/AlgoreaFrontend/pull/1517)
- Task API update: use new metadata `usesToken` [`#1515`](https://github.com/France-ioi/AlgoreaFrontend/pull/1515)
- Updates ts lib [`#1511`](https://github.com/France-ioi/AlgoreaFrontend/pull/1511)
- migration to standalone components [`#1510`](https://github.com/France-ioi/AlgoreaFrontend/pull/1510)
- Load task earlier [`#1497`](https://github.com/France-ioi/AlgoreaFrontend/pull/1497)

## [v2.36.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.35.1...v2.36.0) - 2023-10-04

- Improves thread list [`#1509`](https://github.com/France-ioi/AlgoreaFrontend/pull/1509)
- Adds message color scheme for observing participant [`#1508`](https://github.com/France-ioi/AlgoreaFrontend/pull/1508)
- Adds incrementing count for send message [`#1507`](https://github.com/France-ioi/AlgoreaFrontend/pull/1507)
- Adds item title in thread header [`#1505`](https://github.com/France-ioi/AlgoreaFrontend/pull/1505)
- Allow to navigate other item without closing the thread [`#1506`](https://github.com/France-ioi/AlgoreaFrontend/pull/1506)
- Fixes position of bubbles in thread message [`#1498`](https://github.com/France-ioi/AlgoreaFrontend/pull/1498)
- Feature/forum open close thread implementation [`#1496`](https://github.com/France-ioi/AlgoreaFrontend/pull/1496)
- Feature/display status and status changing button [`#1490`](https://github.com/France-ioi/AlgoreaFrontend/pull/1490)
- change open/close button labels to show/hide to avoid confusion [`#1491`](https://github.com/France-ioi/AlgoreaFrontend/pull/1491)
- Disable discussion for few cases [`#1493`](https://github.com/France-ioi/AlgoreaFrontend/pull/1493)
- remove the 'sent at' in front of date/time in the forum [`#1495`](https://github.com/France-ioi/AlgoreaFrontend/pull/1495)

## [v2.35.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.35.0...v2.35.1) - 2023-09-25

- fix default breadcrumb display behavior [`#1489`](https://github.com/France-ioi/AlgoreaFrontend/pull/1489)

## [v2.35.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.34.1...v2.35.0) - 2023-09-21

- Handle paging event log pages [`#1468`](https://github.com/France-ioi/AlgoreaFrontend/pull/1468)
- Toggle thread from list [`#1487`](https://github.com/France-ioi/AlgoreaFrontend/pull/1487)
- Removes unused scss-bundle package [`#1485`](https://github.com/France-ioi/AlgoreaFrontend/pull/1485)
- New design/form inputs [`#1472`](https://github.com/France-ioi/AlgoreaFrontend/pull/1472)
- Fixes cli warning of import fp-ts functions pipe [`#1486`](https://github.com/France-ioi/AlgoreaFrontend/pull/1486)
- New design/form select [`#1481`](https://github.com/France-ioi/AlgoreaFrontend/pull/1481)
- Improves design for selection component [`#1480`](https://github.com/France-ioi/AlgoreaFrontend/pull/1480)
- Adds re design for textarea [`#1479`](https://github.com/France-ioi/AlgoreaFrontend/pull/1479)
- Changes design for observation mode [`#1462`](https://github.com/France-ioi/AlgoreaFrontend/pull/1462)
- Bump @cypress/request and cypress [`#1464`](https://github.com/France-ioi/AlgoreaFrontend/pull/1464)
- Feature/update primeng and angular [`#1478`](https://github.com/France-ioi/AlgoreaFrontend/pull/1478)

## [v2.34.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.34.0...v2.34.1) - 2023-09-15

- Fix web manifest file distribution [`#1477`](https://github.com/France-ioi/AlgoreaFrontend/pull/1477)

## [v2.34.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.33.5...v2.34.0) - 2023-09-13

- Add highlights for search results [`#1459`](https://github.com/France-ioi/AlgoreaFrontend/pull/1459)

## [v2.33.5](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.33.4...v2.33.5) - 2023-09-12

- Quick-fix: make sure the breadcrumb is not shown in the top when using LTI [`#1469`](https://github.com/France-ioi/AlgoreaFrontend/pull/1469)
- Adds text id server error validation [`#1460`](https://github.com/France-ioi/AlgoreaFrontend/pull/1460)

## [v2.33.4](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.33.3...v2.33.4) - 2023-09-11

- Feature/move tabs in top bar [`#1456`](https://github.com/France-ioi/AlgoreaFrontend/pull/1456)
- Fix CI testing issue [`#1466`](https://github.com/France-ioi/AlgoreaFrontend/pull/1466)

## [v2.33.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.33.2...v2.33.3) - 2023-09-08

- Release 2.33.3 [`dc25f75`](https://github.com/France-ioi/AlgoreaFrontend/commit/dc25f75296570889b4b550cbe2d2b4f03b39c3f5)
- fix: should not crash on toggling discussion visibility when forum is disabled [`fa82b2c`](https://github.com/France-ioi/AlgoreaFrontend/commit/fa82b2c58a07a55f21d2a02f2290766ac66ccd87)

## [v2.33.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.33.1...v2.33.2) - 2023-09-08

- minimal changes to support breaking changing of backend v1.11.0 [`#1465`](https://github.com/France-ioi/AlgoreaFrontend/pull/1465)
- Fixes webpack warning [`#1461`](https://github.com/France-ioi/AlgoreaFrontend/pull/1461)
- fetch the thread info on loading, use the thread info token with the WS [`#1455`](https://github.com/France-ioi/AlgoreaFrontend/pull/1455)

## [v2.33.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.33.0...v2.33.1) - 2023-08-29

- Fixes 'Throttle non-visible cross-origin iframes' chrome feature for … [`#1463`](https://github.com/France-ioi/AlgoreaFrontend/pull/1463)
- Fixes participant progress decoder [`#1453`](https://github.com/France-ioi/AlgoreaFrontend/pull/1453)
- Fixes margin for new tabs and mobile arrows [`#1454`](https://github.com/France-ioi/AlgoreaFrontend/pull/1454)
- Adds redesign for forum [`#1447`](https://github.com/France-ioi/AlgoreaFrontend/pull/1447)
- Changes retry button caption in error component [`#1450`](https://github.com/France-ioi/AlgoreaFrontend/pull/1450)
- Make tabs global [`#1446`](https://github.com/France-ioi/AlgoreaFrontend/pull/1446)

## [v2.33.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.32.0...v2.33.0) - 2023-08-07

- Adds auto scroll for content [`#1445`](https://github.com/France-ioi/AlgoreaFrontend/pull/1445)
- Adds style improvements [`#1439`](https://github.com/France-ioi/AlgoreaFrontend/pull/1439)
- Adds forum tab and list of threads feature [`#1438`](https://github.com/France-ioi/AlgoreaFrontend/pull/1438)
- Adds animation for the loading component [`#1442`](https://github.com/France-ioi/AlgoreaFrontend/pull/1442)
- Changes font size for tables for non mobile version [`#1441`](https://github.com/France-ioi/AlgoreaFrontend/pull/1441)
- Bump word-wrap from 1.2.3 to 1.2.4 [`#1436`](https://github.com/France-ioi/AlgoreaFrontend/pull/1436)
- Fixes ci script [`#1443`](https://github.com/France-ioi/AlgoreaFrontend/pull/1443)
- Fixes line on hover item of list [`#1440`](https://github.com/France-ioi/AlgoreaFrontend/pull/1440)
- complete the navMenuReload subject on destroy [`#1437`](https://github.com/France-ioi/AlgoreaFrontend/pull/1437)
- Adds new design for path suggestion component [`#1434`](https://github.com/France-ioi/AlgoreaFrontend/pull/1434)

## [v2.32.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.31.7...v2.32.0) - 2023-07-13

- Moves neighbor and thread button into top bar from item and group hea… [`#1433`](https://github.com/France-ioi/AlgoreaFrontend/pull/1433)
- Prepare for backend 1.9.0 [`#1431`](https://github.com/France-ioi/AlgoreaFrontend/pull/1431)
- Moves login, lang, profile buttons into left menu for mobile [`#1423`](https://github.com/France-ioi/AlgoreaFrontend/pull/1423)

## [v2.31.7](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.31.6...v2.31.7) - 2023-07-06

- Fixes layout for mobile [`#1427`](https://github.com/France-ioi/AlgoreaFrontend/pull/1427)
- Prevent score from flashing in the menu when selecting a node [`#1425`](https://github.com/France-ioi/AlgoreaFrontend/pull/1425)
- Left menu: toggle chapter children display [`#1424`](https://github.com/France-ioi/AlgoreaFrontend/pull/1424)

## [v2.31.6](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.31.5...v2.31.6) - 2023-07-05

- Reorganization of main layout and scroll logic [`#1422`](https://github.com/France-ioi/AlgoreaFrontend/pull/1422)
- Fix forum+obs buttons always shown in top bar [`#1421`](https://github.com/France-ioi/AlgoreaFrontend/pull/1421)
- fix: the error and loader both displayed when url not configured [`#1418`](https://github.com/France-ioi/AlgoreaFrontend/pull/1418)
- Fix "no score" items -&gt; should not have no score in menu and top bar [`#1416`](https://github.com/France-ioi/AlgoreaFrontend/pull/1416)
- Improves search result text for left menu [`#1415`](https://github.com/France-ioi/AlgoreaFrontend/pull/1415)

## [v2.31.5](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.31.4...v2.31.5) - 2023-06-26

- Feature/update to angular 16 [`#1411`](https://github.com/France-ioi/AlgoreaFrontend/pull/1411)
- Fix menu flashing on score change [`#1414`](https://github.com/France-ioi/AlgoreaFrontend/pull/1414)

## [v2.31.4](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.31.3...v2.31.4) - 2023-06-23

- Improves card view [`#1407`](https://github.com/France-ioi/AlgoreaFrontend/pull/1407)
- Single loader for tasks [`#1408`](https://github.com/France-ioi/AlgoreaFrontend/pull/1408)
- New design/group page 3 [`#1387`](https://github.com/France-ioi/AlgoreaFrontend/pull/1387)
- Fixes squeezing of back button in left menu [`#1398`](https://github.com/France-ioi/AlgoreaFrontend/pull/1398)
- Adds space for score in top bar [`#1397`](https://github.com/France-ioi/AlgoreaFrontend/pull/1397)
- Removes unused space when no tabs, fixes disabled skills feature [`#1396`](https://github.com/France-ioi/AlgoreaFrontend/pull/1396)

## [v2.31.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.31.2...v2.31.3) - 2023-06-21

- fix: aliases with multiple slashes were not converted correctly [`#1401`](https://github.com/France-ioi/AlgoreaFrontend/pull/1401)
- Fix: task was not loading when landing on the task through another tab [`#1402`](https://github.com/France-ioi/AlgoreaFrontend/pull/1402)

## [v2.31.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.31.1...v2.31.2) - 2023-06-20

- Adds redirect to home on click on logo title [`#1400`](https://github.com/France-ioi/AlgoreaFrontend/pull/1400)

## [v2.31.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.31.0...v2.31.1) - 2023-06-20

- Improves stats and history pages [`#1395`](https://github.com/France-ioi/AlgoreaFrontend/pull/1395)
- Improves text styles for description of item [`#1394`](https://github.com/France-ioi/AlgoreaFrontend/pull/1394)

## [v2.31.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.30.5...v2.31.0) - 2023-06-15

- Adds left menu search component [`#1377`](https://github.com/France-ioi/AlgoreaFrontend/pull/1377)
- New design/group page 2 [`#1386`](https://github.com/France-ioi/AlgoreaFrontend/pull/1386)
- Improves on scroll content logic [`#1385`](https://github.com/France-ioi/AlgoreaFrontend/pull/1385)

## [v2.30.5](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.30.4...v2.30.5) - 2023-06-06

- New design/group page 1 [`#1381`](https://github.com/France-ioi/AlgoreaFrontend/pull/1381)
- Improves grid cards logic [`#1382`](https://github.com/France-ioi/AlgoreaFrontend/pull/1382)

## [v2.30.4](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.30.3...v2.30.4) - 2023-06-05

- Improve menu closing workflow [`#1379`](https://github.com/France-ioi/AlgoreaFrontend/pull/1379)
- Fixes tabs for task [`#1380`](https://github.com/France-ioi/AlgoreaFrontend/pull/1380)

## [v2.30.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.30.2...v2.30.3) - 2023-06-01

- fix the policy which should cause the left menu to close when we select a task [`#1378`](https://github.com/France-ioi/AlgoreaFrontend/pull/1378)

## [v2.30.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.30.1...v2.30.2) - 2023-06-01

- hide automatically the left menu on mobile (narrow) when we select a task in the left menu [`#1376`](https://github.com/France-ioi/AlgoreaFrontend/pull/1376)

## [v2.30.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.30.0...v2.30.1) - 2023-05-31

- New design: new behavior for narrow and header [`#1375`](https://github.com/France-ioi/AlgoreaFrontend/pull/1375)
- Bugfix/new design review 4 [`#1373`](https://github.com/France-ioi/AlgoreaFrontend/pull/1373)
- Bugfix/new design review 3 [`#1372`](https://github.com/France-ioi/AlgoreaFrontend/pull/1372)
- Centres loading and error components for re-designed components [`#1370`](https://github.com/France-ioi/AlgoreaFrontend/pull/1370)
- Bugfix/new design review [`#1367`](https://github.com/France-ioi/AlgoreaFrontend/pull/1367)
- Bump socket.io-parser from 4.2.1 to 4.2.3 [`#1374`](https://github.com/France-ioi/AlgoreaFrontend/pull/1374)
- Bump vm2 from 3.9.17 to 3.9.19 [`#1371`](https://github.com/France-ioi/AlgoreaFrontend/pull/1371)

## [v2.30.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.29.0...v2.30.0) - 2023-05-09

- Feature/new design [`#1344`](https://github.com/France-ioi/AlgoreaFrontend/pull/1344)
- Removes unused theme change code in left menu [`#1365`](https://github.com/France-ioi/AlgoreaFrontend/pull/1365)
- New design/chapter children card [`#1353`](https://github.com/France-ioi/AlgoreaFrontend/pull/1353)
- New design/history table [`#1352`](https://github.com/France-ioi/AlgoreaFrontend/pull/1352)
- New design/item progress tabs [`#1354`](https://github.com/France-ioi/AlgoreaFrontend/pull/1354)
- Adds full height for right container, adds shadow [`#1363`](https://github.com/France-ioi/AlgoreaFrontend/pull/1363)
- New design/children list locked state [`#1355`](https://github.com/France-ioi/AlgoreaFrontend/pull/1355)
- New design/skill page [`#1356`](https://github.com/France-ioi/AlgoreaFrontend/pull/1356)
- New design/page not found [`#1357`](https://github.com/France-ioi/AlgoreaFrontend/pull/1357)
- New design/item loading [`#1358`](https://github.com/France-ioi/AlgoreaFrontend/pull/1358)
- New design/message info [`#1359`](https://github.com/France-ioi/AlgoreaFrontend/pull/1359)
- New design/task error [`#1360`](https://github.com/France-ioi/AlgoreaFrontend/pull/1360)
- Fixes tabs for item [`#1364`](https://github.com/France-ioi/AlgoreaFrontend/pull/1364)
- New design/item description [`#1351`](https://github.com/France-ioi/AlgoreaFrontend/pull/1351)
- New design/chapter children list [`#1350`](https://github.com/France-ioi/AlgoreaFrontend/pull/1350)
- New design/content tabs [`#1349`](https://github.com/France-ioi/AlgoreaFrontend/pull/1349)
- New design/content header [`#1348`](https://github.com/France-ioi/AlgoreaFrontend/pull/1348)
- New design/layout right panel [`#1347`](https://github.com/France-ioi/AlgoreaFrontend/pull/1347)
- Adds new design for left menu [`#1345`](https://github.com/France-ioi/AlgoreaFrontend/pull/1345)
- New design/layout [`#1343`](https://github.com/France-ioi/AlgoreaFrontend/pull/1343)
- Bump vm2 from 3.9.16 to 3.9.17 [`#1346`](https://github.com/France-ioi/AlgoreaFrontend/pull/1346)
- Fix breadcrumb error handling [`#1342`](https://github.com/France-ioi/AlgoreaFrontend/pull/1342)
- Bump vm2 from 3.9.15 to 3.9.16 [`#1341`](https://github.com/France-ioi/AlgoreaFrontend/pull/1341)

## [v2.29.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.28.1...v2.29.0) - 2023-04-12

- Left menu keep task on l2 [`#1340`](https://github.com/France-ioi/AlgoreaFrontend/pull/1340)
- Adds forced scroll for app [`#1338`](https://github.com/France-ioi/AlgoreaFrontend/pull/1338)
- Fixes scroll to inside iframe [`#1337`](https://github.com/France-ioi/AlgoreaFrontend/pull/1337)
- Bump vm2 from 3.9.11 to 3.9.15 [`#1339`](https://github.com/France-ioi/AlgoreaFrontend/pull/1339)
- Bugfix/do not display score on children list for items with no score [`#1336`](https://github.com/France-ioi/AlgoreaFrontend/pull/1336)

## [v2.28.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.28.0...v2.28.1) - 2023-04-05

- Do not wait for answer to gen token [`#1334`](https://github.com/France-ioi/AlgoreaFrontend/pull/1334)
- Feature/convert button to a element with styles [`#1335`](https://github.com/France-ioi/AlgoreaFrontend/pull/1335)

## [v2.28.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.27.0...v2.28.0) - 2023-04-05

- Adds button link to the best answer into user progress details component [`#1331`](https://github.com/France-ioi/AlgoreaFrontend/pull/1331)
- openUrl: choose the closest breadcrumbs when several ones [`#1332`](https://github.com/France-ioi/AlgoreaFrontend/pull/1332)
- do not fetch a new result list after a start result as all values can be guessed [`#1333`](https://github.com/France-ioi/AlgoreaFrontend/pull/1333)
- fix: recover after an item error (invalid item) [`#1329`](https://github.com/France-ioi/AlgoreaFrontend/pull/1329)
- Support for "openUrl" API with text_id [`#1328`](https://github.com/France-ioi/AlgoreaFrontend/pull/1328)
- Allows loading the best answer for Task [`#1310`](https://github.com/France-ioi/AlgoreaFrontend/pull/1310)

## [v2.27.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.26.3...v2.27.0) - 2023-03-22

- User-friendly item paths [`#1326`](https://github.com/France-ioi/AlgoreaFrontend/pull/1326)
- deny errors from extensions/add-ons as recommended by sentry [`#1325`](https://github.com/France-ioi/AlgoreaFrontend/pull/1325)
- Changes no permissions message in item permissions component [`#1324`](https://github.com/France-ioi/AlgoreaFrontend/pull/1324)
- use appropriate package for sentry for angular &gt;12 [`#1322`](https://github.com/France-ioi/AlgoreaFrontend/pull/1322)

## [v2.26.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.26.2...v2.26.3) - 2023-03-20

- ignore a firefox error when add-ons keep references to DOM objects af… [`#1323`](https://github.com/France-ioi/AlgoreaFrontend/pull/1323)
- Item-content: Fix behaviors to prepare for explicit-entry activities [`#1321`](https://github.com/France-ioi/AlgoreaFrontend/pull/1321)

## [v2.26.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.26.1...v2.26.2) - 2023-03-13

- Fix do not drop path when valid [`#1316`](https://github.com/France-ioi/AlgoreaFrontend/pull/1316)
- Fixes not validated case for user progress details [`#1315`](https://github.com/France-ioi/AlgoreaFrontend/pull/1315)
- improve/fix answer loading error handling [`#1319`](https://github.com/France-ioi/AlgoreaFrontend/pull/1319)
- only load active tab content at launch [`#1320`](https://github.com/France-ioi/AlgoreaFrontend/pull/1320)
- fix many memory leaks due to many unreleased observables [`#1318`](https://github.com/France-ioi/AlgoreaFrontend/pull/1318)
- Answer loading refactoring [`#1308`](https://github.com/France-ioi/AlgoreaFrontend/pull/1308)
- Improves path suggestion component [`#1291`](https://github.com/France-ioi/AlgoreaFrontend/pull/1291)

## [v2.26.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.26.0...v2.26.1) - 2023-03-01

- Fixes show user progress details overlay component [`#1309`](https://github.com/France-ioi/AlgoreaFrontend/pull/1309)
- Fixes duplicated requests [`#1302`](https://github.com/France-ioi/AlgoreaFrontend/pull/1302)

## [v2.26.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.25.1...v2.26.0) - 2023-02-23

- Adds dependencies section [`#1300`](https://github.com/France-ioi/AlgoreaFrontend/pull/1300)
- Fix answer loading in obs [`#1270`](https://github.com/France-ioi/AlgoreaFrontend/pull/1270)
- support slashes in paths with 'r/*' + allow providing path [`#1298`](https://github.com/France-ioi/AlgoreaFrontend/pull/1298)
- allow loading the best answer without knowing its id [`#1271`](https://github.com/France-ioi/AlgoreaFrontend/pull/1271)
- Redirect (hardcoded) paths to ids [`#1297`](https://github.com/France-ioi/AlgoreaFrontend/pull/1297)
- Fixes group and user pages for mobile [`#1296`](https://github.com/France-ioi/AlgoreaFrontend/pull/1296)
- Updates Angular to v15 [`#1293`](https://github.com/France-ioi/AlgoreaFrontend/pull/1293)
- Adds https notification for 'Thumbnail url' field [`#1295`](https://github.com/France-ioi/AlgoreaFrontend/pull/1295)
- Hides incomplete features [`#1294`](https://github.com/France-ioi/AlgoreaFrontend/pull/1294)
- Adds type for invisible item [`#1292`](https://github.com/France-ioi/AlgoreaFrontend/pull/1292)
- Allows to start watching group in collapsed mode [`#1278`](https://github.com/France-ioi/AlgoreaFrontend/pull/1278)
- Migrates from Protractor to Cypress e2e tests [`#1287`](https://github.com/France-ioi/AlgoreaFrontend/pull/1287)
- Feature/limit image url length to 2048 char [`#1289`](https://github.com/France-ioi/AlgoreaFrontend/pull/1289)
- Adds reload left menu after join a group [`#1288`](https://github.com/France-ioi/AlgoreaFrontend/pull/1288)
- Bump cacheable-request and release-it [`#1290`](https://github.com/France-ioi/AlgoreaFrontend/pull/1290)
- Bump http-cache-semantics from 4.1.0 to 4.1.1 [`#1286`](https://github.com/France-ioi/AlgoreaFrontend/pull/1286)
- Bump jszip from 3.7.1 to 3.10.1 [`#1285`](https://github.com/France-ioi/AlgoreaFrontend/pull/1285)
- Fixes text_id in item parameters page [`#1281`](https://github.com/France-ioi/AlgoreaFrontend/pull/1281)
- Adds tooltip for leave group button [`#1282`](https://github.com/France-ioi/AlgoreaFrontend/pull/1282)
- Bump ua-parser-js from 0.7.31 to 0.7.33 [`#1284`](https://github.com/France-ioi/AlgoreaFrontend/pull/1284)
- Adds new preload fonts [`#1283`](https://github.com/France-ioi/AlgoreaFrontend/pull/1283)

## [v2.25.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v2.25.0...v2.25.1) - 2023-01-25

- Removes Course type [`#1277`](https://github.com/France-ioi/AlgoreaFrontend/pull/1277)
- Fixes reloading menu after add new group [`#1272`](https://github.com/France-ioi/AlgoreaFrontend/pull/1272)

## [v2.25.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.25.0...v2.25.0) - 2023-01-20

- Release 2.25.0 [`516b6b0`](https://github.com/France-ioi/AlgoreaFrontend/commit/516b6b0297a17d4698d9fda1efc42d7accd313cb)

## [v1.25.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.24.0...v1.25.0) - 2023-01-20

- remove the temp fix as it is now fixed in the service [`#1274`](https://github.com/France-ioi/AlgoreaFrontend/pull/1274)
- Allows to add url on adding new content [`#1269`](https://github.com/France-ioi/AlgoreaFrontend/pull/1269)
- Changes search limit from 4 to 10 [`#1268`](https://github.com/France-ioi/AlgoreaFrontend/pull/1268)
- Eslint deprecation [`#1267`](https://github.com/France-ioi/AlgoreaFrontend/pull/1267)
- Allows to paste code snippets in chat [`#1261`](https://github.com/France-ioi/AlgoreaFrontend/pull/1261)
- Fixes full height directive for task resize case [`#1264`](https://github.com/France-ioi/AlgoreaFrontend/pull/1264)

## [v1.24.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.23.0...v1.24.0) - 2023-01-11

- Fix asset distribution [`#1259`](https://github.com/France-ioi/AlgoreaFrontend/pull/1259)
- Splits skill and activity lists [`#1253`](https://github.com/France-ioi/AlgoreaFrontend/pull/1253)
- Adds item not found handling for associated root item [`#1257`](https://github.com/France-ioi/AlgoreaFrontend/pull/1257)
- Feature/improve log view layout [`#1256`](https://github.com/France-ioi/AlgoreaFrontend/pull/1256)

## [v1.23.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.22.0...v1.23.0) - 2023-01-05

- Adds chunk error handling [`#1254`](https://github.com/France-ioi/AlgoreaFrontend/pull/1254)
- Feature/grid view for chapter [`#1252`](https://github.com/France-ioi/AlgoreaFrontend/pull/1252)
- Splits skill children between skills and activities [`#1241`](https://github.com/France-ioi/AlgoreaFrontend/pull/1241)
- Bump json5 from 2.2.1 to 2.2.3 [`#1255`](https://github.com/France-ioi/AlgoreaFrontend/pull/1255)

## [v1.22.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.21.1...v1.22.0) - 2022-12-23

- Forum: allow loading answers  [`#1235`](https://github.com/France-ioi/AlgoreaFrontend/pull/1235)

## [v1.21.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.21.0...v1.21.1) - 2022-12-23

- improve a bit the top bar layout to reduce the left margin for groups [`#1246`](https://github.com/France-ioi/AlgoreaFrontend/pull/1246)
- Bugfix: Edit tab not updated [`#1242`](https://github.com/France-ioi/AlgoreaFrontend/pull/1242)

## [v1.21.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.20.0...v1.21.0) - 2022-12-21

- Refresh left menu on perm update [`#1239`](https://github.com/France-ioi/AlgoreaFrontend/pull/1239)

## [v1.20.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.19.0...v1.20.0) - 2022-12-21

- refresh the left menu content when permissions have been updated [`#1238`](https://github.com/France-ioi/AlgoreaFrontend/pull/1238)
- Children list: add watched-group scores [`#1237`](https://github.com/France-ioi/AlgoreaFrontend/pull/1237)
- Improves thread opening logic, fixes thread opening margin top bugs [`#1233`](https://github.com/France-ioi/AlgoreaFrontend/pull/1233)
- Adds image_url parameter into edit parameters [`#1234`](https://github.com/France-ioi/AlgoreaFrontend/pull/1234)
- Feature/allow setting root skill [`#1228`](https://github.com/France-ioi/AlgoreaFrontend/pull/1228)
- Fixes progress tabs for mobile [`#1213`](https://github.com/France-ioi/AlgoreaFrontend/pull/1213)
- Feature/item parameters add children layout [`#1232`](https://github.com/France-ioi/AlgoreaFrontend/pull/1232)
- fix: show score in collapsed-mode top bar when available [`#1229`](https://github.com/France-ioi/AlgoreaFrontend/pull/1229)
- Bump qs from 6.5.2 to 6.5.3 [`#1231`](https://github.com/France-ioi/AlgoreaFrontend/pull/1231)

## [v1.19.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.18.0...v1.19.0) - 2022-12-09

- forum thread: add user info and separate user-me-outsider bubbles [`#1216`](https://github.com/France-ioi/AlgoreaFrontend/pull/1216)
- Adds reset add content form after request successful [`#1215`](https://github.com/France-ioi/AlgoreaFrontend/pull/1215)
- disable ts checks which are inconvenient for dev ('ng serve' failing) and are done by eslint anyway [`#1224`](https://github.com/France-ioi/AlgoreaFrontend/pull/1224)
- Fixes scroll jumping on progress select change [`#1217`](https://github.com/France-ioi/AlgoreaFrontend/pull/1217)
- rename 'dependencies' tab [`#1222`](https://github.com/France-ioi/AlgoreaFrontend/pull/1222)

## [v1.18.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.17.0...v1.18.0) - 2022-12-06

- Improves login button for mobile [`#1214`](https://github.com/France-ioi/AlgoreaFrontend/pull/1214)
- Feature/do not block UI on font load postbuild [`#1212`](https://github.com/France-ioi/AlgoreaFrontend/pull/1212)
- Allows to render html content in description on chapter and skill pages [`#1208`](https://github.com/France-ioi/AlgoreaFrontend/pull/1208)
- Bump decode-uri-component from 0.2.0 to 0.2.2 [`#1211`](https://github.com/France-ioi/AlgoreaFrontend/pull/1211)
- Removes click outside lib, removes select component [`#1209`](https://github.com/France-ioi/AlgoreaFrontend/pull/1209)
- Makes left menu on mobile as full size [`#1206`](https://github.com/France-ioi/AlgoreaFrontend/pull/1206)
- fix condition so that the 2 cases are exclusive [`#1210`](https://github.com/France-ioi/AlgoreaFrontend/pull/1210)
- Handle jschannel timeouts [`#1207`](https://github.com/France-ioi/AlgoreaFrontend/pull/1207)

## [v1.17.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.16.0...v1.17.0) - 2022-12-01

- Feature/forum thread design [`#1188`](https://github.com/France-ioi/AlgoreaFrontend/pull/1188)

## [v1.16.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.15.0...v1.16.0) - 2022-11-30

- set default view propagation to none so that users cannot see new items before they are ready [`#1205`](https://github.com/France-ioi/AlgoreaFrontend/pull/1205)
- toast at the bottom left [`#1204`](https://github.com/France-ioi/AlgoreaFrontend/pull/1204)
- fix: display observed-group scores in left menu [`#1203`](https://github.com/France-ioi/AlgoreaFrontend/pull/1203)
- temp fix: do not return 'users' among group roots (while backend is not fixed) [`#1198`](https://github.com/France-ioi/AlgoreaFrontend/pull/1198)
- Merge item by id details [`#1194`](https://github.com/France-ioi/AlgoreaFrontend/pull/1194)

## [v1.15.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.14.1...v1.15.0) - 2022-11-28

- openURL support for internal link using item id [`#1197`](https://github.com/France-ioi/AlgoreaFrontend/pull/1197)
- Adds user info panel on user page [`#1195`](https://github.com/France-ioi/AlgoreaFrontend/pull/1195)
- Improves flex values [`#1196`](https://github.com/France-ioi/AlgoreaFrontend/pull/1196)
- Adds neighbor navigation into top for groups [`#1193`](https://github.com/France-ioi/AlgoreaFrontend/pull/1193)
- Adds description into permissions edit dialog [`#1192`](https://github.com/France-ioi/AlgoreaFrontend/pull/1192)
- Removes description from item task [`#1191`](https://github.com/France-ioi/AlgoreaFrontend/pull/1191)
- extend timeout for log services as they may be quite slow [`#1190`](https://github.com/France-ioi/AlgoreaFrontend/pull/1190)
- Bump engine.io and socket.io [`#1189`](https://github.com/France-ioi/AlgoreaFrontend/pull/1189)
- remove hack for hash-routing backward compatibility [`#1187`](https://github.com/France-ioi/AlgoreaFrontend/pull/1187)

## [v1.14.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.14.0...v1.14.1) - 2022-11-17

- improve error reporting for jschannel [`#1185`](https://github.com/France-ioi/AlgoreaFrontend/pull/1185)
- Feature/reduce css file size [`#1178`](https://github.com/France-ioi/AlgoreaFrontend/pull/1178)
- Feature/basic interface for the forum (v2) [`#1180`](https://github.com/France-ioi/AlgoreaFrontend/pull/1180)
- refresh left menu after score change so that 'lock' states are updated [`#1183`](https://github.com/France-ioi/AlgoreaFrontend/pull/1183)
- Remove the item-edit component (unused)  [`#1182`](https://github.com/France-ioi/AlgoreaFrontend/pull/1182)
- Bump loader-utils from 2.0.3 to 2.0.4 [`#1181`](https://github.com/France-ioi/AlgoreaFrontend/pull/1181)

## [v1.14.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.13.3...v1.14.0) - 2022-11-15

- Task edition [`#1179`](https://github.com/France-ioi/AlgoreaFrontend/pull/1179)
- remove item-edit component and the mode service (unused) [`#1176`](https://github.com/France-ioi/AlgoreaFrontend/pull/1176)
- Left menu in observation [`#1174`](https://github.com/France-ioi/AlgoreaFrontend/pull/1174)
- ignore error which comes from a chrome extension [`#1177`](https://github.com/France-ioi/AlgoreaFrontend/pull/1177)

## [v1.13.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.13.2...v1.13.3) - 2022-11-11

- Bump socket.io-parser from 4.0.4 to 4.0.5 [`#1172`](https://github.com/France-ioi/AlgoreaFrontend/pull/1172)
- Bump loader-utils from 2.0.2 to 2.0.3 [`#1171`](https://github.com/France-ioi/AlgoreaFrontend/pull/1171)
- fix: non-error was reported as error as there were no filters [`#1173`](https://github.com/France-ioi/AlgoreaFrontend/pull/1173)
- add feature flags to disable the group access tab (as long it is not really implemented) [`#1170`](https://github.com/France-ioi/AlgoreaFrontend/pull/1170)
- Improve error handling [`#1169`](https://github.com/France-ioi/AlgoreaFrontend/pull/1169)

## [v1.13.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.13.1...v1.13.2) - 2022-11-04

- fix: load the left menu even if the user-page is on error [`#1168`](https://github.com/France-ioi/AlgoreaFrontend/pull/1168)
- make sure the left menu is loaded even on a non existing page [`#1167`](https://github.com/France-ioi/AlgoreaFrontend/pull/1167)
- Use unknown for error states [`#1165`](https://github.com/France-ioi/AlgoreaFrontend/pull/1165)
- merge by-id and details for groups [`#1164`](https://github.com/France-ioi/AlgoreaFrontend/pull/1164)
- make sure the menu is displayed even if the item loading fails [`#1166`](https://github.com/France-ioi/AlgoreaFrontend/pull/1166)
- Fixes pending changes guard [`#1158`](https://github.com/France-ioi/AlgoreaFrontend/pull/1158)
- Forum push submissions [`#1163`](https://github.com/France-ioi/AlgoreaFrontend/pull/1163)
- Adds height compensation for floating save buttons [`#1161`](https://github.com/France-ioi/AlgoreaFrontend/pull/1161)

## [v1.13.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.13.0...v1.13.1) - 2022-11-01

- handle addition task error (not very it changes something) [`#1162`](https://github.com/France-ioi/AlgoreaFrontend/pull/1162)
- Forum deploymt2 [`#1160`](https://github.com/France-ioi/AlgoreaFrontend/pull/1160)
- Forum deploymt [`#1157`](https://github.com/France-ioi/AlgoreaFrontend/pull/1157)
- Feature/permissions modal add computed perms [`#1155`](https://github.com/France-ioi/AlgoreaFrontend/pull/1155)
- fix progress tab content showing in cases it shouldn't [`#1156`](https://github.com/France-ioi/AlgoreaFrontend/pull/1156)
- Fixes related to tab display for items [`#1153`](https://github.com/France-ioi/AlgoreaFrontend/pull/1153)
- fix lint warning [`#1154`](https://github.com/France-ioi/AlgoreaFrontend/pull/1154)
- Fix item children menu reload (+ fix a related bug) [`#1150`](https://github.com/France-ioi/AlgoreaFrontend/pull/1150)

## [v1.13.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.12.3...v1.13.0) - 2022-10-10

- Fixes duplication in chapter view matrix [`#1149`](https://github.com/France-ioi/AlgoreaFrontend/pull/1149)
- Feature/item dependency display it to regular users [`#1147`](https://github.com/France-ioi/AlgoreaFrontend/pull/1147)

## [v1.12.3](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.12.2...v1.12.3) - 2022-10-10

- bugfix: do not use auth interception for all auth-related services [`#1148`](https://github.com/France-ioi/AlgoreaFrontend/pull/1148)

## [v1.12.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.12.1...v1.12.2) - 2022-10-04

- Release 1.12.2 [`1631ad5`](https://github.com/France-ioi/AlgoreaFrontend/commit/1631ad580566a57549869578e2e9275ac42f0c17)
- quick fix: support for 'joined_by_badge' join type for members [`9a43484`](https://github.com/France-ioi/AlgoreaFrontend/commit/9a434841a08c3189da79bdeac695d5c94f4495dd)

## [v1.12.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.12.0...v1.12.1) - 2022-09-28

- Various updates on interceptors [`#1146`](https://github.com/France-ioi/AlgoreaFrontend/pull/1146)
- create mock server [`#489`](https://github.com/France-ioi/AlgoreaFrontend/pull/489)
- Improves error handling for add content component [`#1140`](https://github.com/France-ioi/AlgoreaFrontend/pull/1140)

## [v1.12.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.11.2...v1.12.0) - 2022-09-21

- Disable hash routing [`#1114`](https://github.com/France-ioi/AlgoreaFrontend/pull/1114)

## [v1.11.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.11.1...v1.11.2) - 2022-09-19

- Bump got and release-it [`#1144`](https://github.com/France-ioi/AlgoreaFrontend/pull/1144)
- Feature/permission modal do fetch or save in modal [`#1132`](https://github.com/France-ioi/AlgoreaFrontend/pull/1132)
- Sentry improvements [`#1142`](https://github.com/France-ioi/AlgoreaFrontend/pull/1142)
- prevent 403 on answer (e.g. if you reuse a link loading an answer while being logged out) to cause a crash [`#1143`](https://github.com/France-ioi/AlgoreaFrontend/pull/1143)
- Keep 'path' to group/user in observation mode [`#1139`](https://github.com/France-ioi/AlgoreaFrontend/pull/1139)

## [v1.11.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.11.0...v1.11.1) - 2022-09-07

- fix the crash report which is triggered when leaving a component which h has not been shown because of loading or error [`#1138`](https://github.com/France-ioi/AlgoreaFrontend/pull/1138)

## [v1.11.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.10.2...v1.11.0) - 2022-09-05

- Adds placeholder for score while its unknown [`#1136`](https://github.com/France-ioi/AlgoreaFrontend/pull/1136)
- Fixes edit children route [`#1134`](https://github.com/France-ioi/AlgoreaFrontend/pull/1134)
- Moves edit item into edit details, fixes pending changes logic [`#1128`](https://github.com/France-ioi/AlgoreaFrontend/pull/1128)
- Adds remove item dependency feature [`#1131`](https://github.com/France-ioi/AlgoreaFrontend/pull/1131)
- implement forum [`#1110`](https://github.com/France-ioi/AlgoreaFrontend/pull/1110)
- Feature/item dependency allow adding [`#1116`](https://github.com/France-ioi/AlgoreaFrontend/pull/1116)
- Fixes scroll logic in left menu [`#1122`](https://github.com/France-ioi/AlgoreaFrontend/pull/1122)
- remove unused assets rules (files are not there anymore) [`#1117`](https://github.com/France-ioi/AlgoreaFrontend/pull/1117)

## [v1.10.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.10.1...v1.10.2) - 2022-08-01

- Updates primeng [`#1118`](https://github.com/France-ioi/AlgoreaFrontend/pull/1118)

## [v1.10.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.10.0...v1.10.1) - 2022-07-28

- Fix network errors [`#1113`](https://github.com/France-ioi/AlgoreaFrontend/pull/1113)
- Feature/move chapter children editing to regular tab [`#1077`](https://github.com/France-ioi/AlgoreaFrontend/pull/1077)
- Left nav rework for group observation update [`#1106`](https://github.com/France-ioi/AlgoreaFrontend/pull/1106)
- Bump parse-url from 6.0.0 to 6.0.3 [`#1112`](https://github.com/France-ioi/AlgoreaFrontend/pull/1112)
- Changes alignment to the top for task spinner and loading messages [`#1107`](https://github.com/France-ioi/AlgoreaFrontend/pull/1107)
- Feature/upgrade to angular v14 [`#1104`](https://github.com/France-ioi/AlgoreaFrontend/pull/1104)

## [v1.10.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.9.2...v1.10.0) - 2022-07-22

- Feature/item dependency read only list for admin [`#1097`](https://github.com/France-ioi/AlgoreaFrontend/pull/1097)
- Adds can deactivate guard for case when id of group is changing [`#1101`](https://github.com/France-ioi/AlgoreaFrontend/pull/1101)
- Prevent the root-activities services to be always called when loading the app [`#1102`](https://github.com/France-ioi/AlgoreaFrontend/pull/1102)
- Add watching to navigation service  [`#1100`](https://github.com/France-ioi/AlgoreaFrontend/pull/1100)
- Bump parse-url from 6.0.0 to 6.0.2 [`#1095`](https://github.com/France-ioi/AlgoreaFrontend/pull/1095)
- fix handling of can-grant-access indicator when watching via url [`#1094`](https://github.com/France-ioi/AlgoreaFrontend/pull/1094)
- fix unhandled http error when watching group [`#1091`](https://github.com/France-ioi/AlgoreaFrontend/pull/1091)
- refresh nav when associated activity changes [`#1092`](https://github.com/France-ioi/AlgoreaFrontend/pull/1092)
- Item permission models [`#1096`](https://github.com/France-ioi/AlgoreaFrontend/pull/1096)
- Fixes sort for all descendants [`#1098`](https://github.com/France-ioi/AlgoreaFrontend/pull/1098)
- Fixes can give permissions for item [`#1093`](https://github.com/France-ioi/AlgoreaFrontend/pull/1093)
- fix the ordering of suggested activities [`#1089`](https://github.com/France-ioi/AlgoreaFrontend/pull/1089)
- Adds handling of the 403 status for group log view component [`#1081`](https://github.com/France-ioi/AlgoreaFrontend/pull/1081)
- Feature/improve edit permission button [`#1065`](https://github.com/France-ioi/AlgoreaFrontend/pull/1065)
- Forum threads [`#1069`](https://github.com/France-ioi/AlgoreaFrontend/pull/1069)

## [v1.9.2](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.9.1...v1.9.2) - 2022-06-29

- Left menu: reload on content change [`#1072`](https://github.com/France-ioi/AlgoreaFrontend/pull/1072)
- Distribute non-CSS assets to the asset domain [`#1079`](https://github.com/France-ioi/AlgoreaFrontend/pull/1079)
- Fixes edit permissions of item, changes variable naming [`#1078`](https://github.com/France-ioi/AlgoreaFrontend/pull/1078)
- fix task tab disappearing [`#1076`](https://github.com/France-ioi/AlgoreaFrontend/pull/1076)
- Left menu: recover on children fetching error [`#1071`](https://github.com/France-ioi/AlgoreaFrontend/pull/1071)
- Fixes Composition tab [`#1075`](https://github.com/France-ioi/AlgoreaFrontend/pull/1075)
- Feature/allow to disable skills [`#1048`](https://github.com/France-ioi/AlgoreaFrontend/pull/1048)

## [v1.9.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.9.0...v1.9.1) - 2022-06-09

- Fixes log view for current user [`#1062`](https://github.com/France-ioi/AlgoreaFrontend/pull/1062)
- fix refresh token timeout [`#1061`](https://github.com/France-ioi/AlgoreaFrontend/pull/1061)

## [v1.9.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.8.0...v1.9.0) - 2022-06-06

- Bugfix/error report modal on profile refresh error [`#1054`](https://github.com/France-ioi/AlgoreaFrontend/pull/1054)
- Feature/group editing move editing into the settings tab [`#1010`](https://github.com/France-ioi/AlgoreaFrontend/pull/1010)
- Feature/split personal data from platform settings [`#1046`](https://github.com/France-ioi/AlgoreaFrontend/pull/1046)
- Makes whole section paragraph header area as clickable area when curs… [`#1049`](https://github.com/France-ioi/AlgoreaFrontend/pull/1049)

## [v1.8.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.7.0...v1.8.0) - 2022-05-31

- Improves alignment for progress details overlay [`#1044`](https://github.com/France-ioi/AlgoreaFrontend/pull/1044)
- fix unhandled xhr error/timeout [`#1043`](https://github.com/France-ioi/AlgoreaFrontend/pull/1043)
- Feature/let user modify his profile [`#1004`](https://github.com/France-ioi/AlgoreaFrontend/pull/1004)
- Feature/use p button instead of alg button [`#1034`](https://github.com/France-ioi/AlgoreaFrontend/pull/1034)
- fix my-groups left nav initial tab [`#1037`](https://github.com/France-ioi/AlgoreaFrontend/pull/1037)
- fix modal opening of edit manager form [`#1036`](https://github.com/France-ioi/AlgoreaFrontend/pull/1036)

## [v1.7.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.6.0...v1.7.0) - 2022-05-12

- Fix jschannel error [`#1032`](https://github.com/France-ioi/AlgoreaFrontend/pull/1032)
- Handle request timeouts [`#1026`](https://github.com/France-ioi/AlgoreaFrontend/pull/1026)
- Feature/path suggestion overlay [`#985`](https://github.com/France-ioi/AlgoreaFrontend/pull/985)
- Feature/refactor collapsible section with new section header [`#1023`](https://github.com/France-ioi/AlgoreaFrontend/pull/1023)

## [v1.6.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.5.0...v1.6.0) - 2022-05-11

- fix permission dialog when watching group [`#1029`](https://github.com/France-ioi/AlgoreaFrontend/pull/1029)
- Improves no content message for left menu [`#1027`](https://github.com/France-ioi/AlgoreaFrontend/pull/1027)
- fix blank page on task [`#1028`](https://github.com/France-ioi/AlgoreaFrontend/pull/1028)
- fix type error on history state preventRefetch [`#1021`](https://github.com/France-ioi/AlgoreaFrontend/pull/1021)
- Permissions constraints [`#881`](https://github.com/France-ioi/AlgoreaFrontend/pull/881)

## [v1.5.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.4.0...v1.5.0) - 2022-05-06

- Fixes horizontal scroll bug [`#1019`](https://github.com/France-ioi/AlgoreaFrontend/pull/1019)
- replace distinct by distinctUntilChanged [`#1022`](https://github.com/France-ioi/AlgoreaFrontend/pull/1022)
- fix user page [`#1020`](https://github.com/France-ioi/AlgoreaFrontend/pull/1020)
- catch uncaught lti login error [`#1018`](https://github.com/France-ioi/AlgoreaFrontend/pull/1018)
- refactor lti boolean query params [`#1016`](https://github.com/France-ioi/AlgoreaFrontend/pull/1016)
- Sentry send unexpected errors [`#1015`](https://github.com/France-ioi/AlgoreaFrontend/pull/1015)
- Member list datapager [`#993`](https://github.com/France-ioi/AlgoreaFrontend/pull/993)

## [v1.4.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.3.0...v1.4.0) - 2022-04-27

- load more progress [`#892`](https://github.com/France-ioi/AlgoreaFrontend/pull/892)
- Simpler task loading message [`#1006`](https://github.com/France-ioi/AlgoreaFrontend/pull/1006)
- move ensureDefined function [`#1007`](https://github.com/France-ioi/AlgoreaFrontend/pull/1007)
- fix task message [`#1005`](https://github.com/France-ioi/AlgoreaFrontend/pull/1005)

## [v1.3.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.2.1...v1.3.0) - 2022-04-26

- handle refresh token error [`#995`](https://github.com/France-ioi/AlgoreaFrontend/pull/995)
- refactor item task loader message [`#1001`](https://github.com/France-ioi/AlgoreaFrontend/pull/1001)
- Feature/observation mode display group permission on item part 2 [`#986`](https://github.com/France-ioi/AlgoreaFrontend/pull/986)
- Catch generate answer token error [`#999`](https://github.com/France-ioi/AlgoreaFrontend/pull/999)
- Adds style for links in not found pages [`#996`](https://github.com/France-ioi/AlgoreaFrontend/pull/996)
- Adds refresh button for task when failed [`#990`](https://github.com/France-ioi/AlgoreaFrontend/pull/990)
- delegate layout initialization to routes [`#952`](https://github.com/France-ioi/AlgoreaFrontend/pull/952)
- Fixes subtitle for my groups [`#992`](https://github.com/France-ioi/AlgoreaFrontend/pull/992)
- Version injection [`#987`](https://github.com/France-ioi/AlgoreaFrontend/pull/987)
- enable source maps for prod as the code is opensource anyway [`#988`](https://github.com/France-ioi/AlgoreaFrontend/pull/988)
- Fix group nav [`#984`](https://github.com/France-ioi/AlgoreaFrontend/pull/984)
- Bump minimist from 1.2.5 to 1.2.6 [`#979`](https://github.com/France-ioi/AlgoreaFrontend/pull/979)

## [v1.2.1](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.2.0...v1.2.1) - 2022-04-01

- Fix bug: only emit error only when the first connection is not made [`#983`](https://github.com/France-ioi/AlgoreaFrontend/pull/983)

## [v1.2.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.1.0...v1.2.0) - 2022-03-29

- catch uncaught task errors [`#977`](https://github.com/France-ioi/AlgoreaFrontend/pull/977)
- fix blank page when switching from item edit to normal mode [`#975`](https://github.com/France-ioi/AlgoreaFrontend/pull/975)
- Remove enum watching [`#974`](https://github.com/France-ioi/AlgoreaFrontend/pull/974)
- Feature/not display via group for some groups [`#972`](https://github.com/France-ioi/AlgoreaFrontend/pull/972)
- fix task no tab selected after viewport full frame change [`#971`](https://github.com/France-ioi/AlgoreaFrontend/pull/971)
- sort task tabs [`#970`](https://github.com/France-ioi/AlgoreaFrontend/pull/970)
- fix task auto height [`#969`](https://github.com/France-ioi/AlgoreaFrontend/pull/969)
- Integrate sentry for crash tracking and tracing [`#967`](https://github.com/France-ioi/AlgoreaFrontend/pull/967)
- fix chapter progress tab display [`#966`](https://github.com/France-ioi/AlgoreaFrontend/pull/966)
- Refactoring watching mode (passed in url) [`#849`](https://github.com/France-ioi/AlgoreaFrontend/pull/849)
- Improves subgroup deletion [`#959`](https://github.com/France-ioi/AlgoreaFrontend/pull/959)
- Improves button variables [`#960`](https://github.com/France-ioi/AlgoreaFrontend/pull/960)
- Bump karma from 6.3.14 to 6.3.16 [`#958`](https://github.com/France-ioi/AlgoreaFrontend/pull/958)

## [v1.1.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v1.0.0...v1.1.0) - 2022-03-09

- Fixes margin for validation text under tabs [`#953`](https://github.com/France-ioi/AlgoreaFrontend/pull/953)
- Feature/fix i18n texts [`#944`](https://github.com/France-ioi/AlgoreaFrontend/pull/944)
- On task loading error: "show task" button [`#956`](https://github.com/France-ioi/AlgoreaFrontend/pull/956)
- allow task to disable progress tab through metadata [`#955`](https://github.com/France-ioi/AlgoreaFrontend/pull/955)
- hide task loader in favor of app loader [`#954`](https://github.com/France-ioi/AlgoreaFrontend/pull/954)
- Fixes user group invitation results parser [`#932`](https://github.com/France-ioi/AlgoreaFrontend/pull/932)
- implement ask hint bebras function [`#856`](https://github.com/France-ioi/AlgoreaFrontend/pull/856)
- Fixes top bar when watch, edit modes [`#942`](https://github.com/France-ioi/AlgoreaFrontend/pull/942)
- lti: keep same task on refresh [`#898`](https://github.com/France-ioi/AlgoreaFrontend/pull/898)
- fix activity margin [`#941`](https://github.com/France-ioi/AlgoreaFrontend/pull/941)
- hide progress tab [`#940`](https://github.com/France-ioi/AlgoreaFrontend/pull/940)
- Hides parent button when false, adds animation [`#910`](https://github.com/France-ioi/AlgoreaFrontend/pull/910)
- add feature flag to hide progress tab [`#939`](https://github.com/France-ioi/AlgoreaFrontend/pull/939)
- add feature flags to disable task tabs [`#938`](https://github.com/France-ioi/AlgoreaFrontend/pull/938)
- push language to task [`#931`](https://github.com/France-ioi/AlgoreaFrontend/pull/931)
- Adds theme supporting [`#928`](https://github.com/France-ioi/AlgoreaFrontend/pull/928)
- rename task tabs [`#934`](https://github.com/France-ioi/AlgoreaFrontend/pull/934)
- Feat/hide solution tab [`#929`](https://github.com/France-ioi/AlgoreaFrontend/pull/929)

## [v1.0.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v0.0.0...v1.0.0) - 2022-02-14

## [v0.0.0](https://github.com/France-ioi/AlgoreaFrontend/compare/v0.0.0-7...v0.0.0) - 2025-07-07

## [v0.0.0-7](https://github.com/France-ioi/AlgoreaFrontend/compare/v0.0.0-6...v0.0.0-7) - 2025-07-07

- fix condition [`4eff29a`](https://github.com/France-ioi/AlgoreaFrontend/commit/4eff29afeee914d7f1b758b6ba5b69f78c340852)

## [v0.0.0-6](https://github.com/France-ioi/AlgoreaFrontend/compare/v0.0.0-5...v0.0.0-6) - 2025-07-07

## [v0.0.0-5](https://github.com/France-ioi/AlgoreaFrontend/compare/v0.0.0-4...v0.0.0-5) - 2025-07-07

- no root index in some cases [`8007396`](https://github.com/France-ioi/AlgoreaFrontend/commit/8007396ba0de9139c7f461f1f207f0a54f2c2ec0)

## [v0.0.0-4](https://github.com/France-ioi/AlgoreaFrontend/compare/v0.0.0-3...v0.0.0-4) - 2025-07-07

- no acl in sync [`1376378`](https://github.com/France-ioi/AlgoreaFrontend/commit/1376378238a1d6d9994c3f34c88d2ead87db7dc5)

## [v0.0.0-3](https://github.com/France-ioi/AlgoreaFrontend/compare/v0.0.0-2...v0.0.0-3) - 2025-07-07

- run with tags and commit ! [`1625df2`](https://github.com/France-ioi/AlgoreaFrontend/commit/1625df2d1c5113e6c741d6af9b68e5e8c86f464b)

## [v0.0.0-2](https://github.com/France-ioi/AlgoreaFrontend/compare/v0.0.0-1...v0.0.0-2) - 2025-07-07

- fix: do not on branch without tag [`3a87895`](https://github.com/France-ioi/AlgoreaFrontend/commit/3a8789558fc398e49d09c8caff7140dc241eb5b6)
