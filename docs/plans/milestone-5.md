# Milestone 5 plan: visual polish, phone layout, dark mode

**Goal:** calm and easy to use on a phone and a laptop, in light and dark.

## Tasks

1. Theme choice: Automatic, Light or Dark. Kept in a cookie, so the server
   already draws the right colours and the page never flashes white.
2. Dark mode buttons: a lighter purple. The old one had a contrast of 1.8
   against the page; shapes need at least 3.
3. Phone list: date and status on one row, so more fits on the screen.
4. Loading screen, and a page for addresses that do not exist.
5. Own icon for the browser tab and the phone's home screen.
6. One small animation: the lines grow when the dashboard opens. Off for people
   who ask their device for less motion.
7. Check every page with axe (an accessibility checker), by keyboard, and at
   320, 390, 768 and 1280 pixels wide.

## Things likely to go wrong, each with a test

- A wrong theme value in the cookie falls back to Automatic.
- The theme must survive reload, log out and saving a form.
- The icons must load before login, but nothing else may.
