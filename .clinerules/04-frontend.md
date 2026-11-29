# Frontend (client/)

- Use the design tokens in `client/src/styles/theme.css`: brand color classes such as `bg-dark-brown` or `text-neutral-600`, the `type-*` text classes (`type-body-lg` for paragraphs on public pages), and Tailwind's normal spacing scale. Never hard-code hex values or arbitrary colors like `bg-[#123456]`; a test fails the build if you do.
- Reuse the components in `client/src/components/ui` (Button, Input, Select, Modal, Table, Toast, banners and so on) before making new ones.
- Every screen that loads or saves data handles loading, error, empty and success states.
- Pages work at phone width without horizontal scrolling, and everything works with the keyboard (focus is visible, dialogs trap and return focus, form fields have labels).
- Buttons that submit something can't be pressed twice while a request is running.
- Add or update tests for any behavior you change, and take desktop and phone screenshots for the PR.
