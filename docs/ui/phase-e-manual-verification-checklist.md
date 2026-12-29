# Phase E — Manual Accessibility Verification Checklist

| Test | Environment | Result | Notes |
|---|---|---|---|
| Keyboard-only navigation | Chrome desktop | Not verified | Checklist only |
| Focus visibility | Chrome desktop | Not verified | |
| Form error recovery (Horse) | Chrome desktop | Not verified | |
| Dialog interaction | Chrome desktop | Not verified | |
| Menu interaction | Chrome desktop | Not verified | |
| Table navigation | Chrome desktop | Not verified | |
| Screen-reader announcements | NVDA+Chrome | Blocked | Environment limitation |
| Browser zoom 200% | Chrome | Not verified | |
| Text scaling | Chrome | Not verified | |
| Forced colors | Windows High Contrast | Not verified | |
| Light/dark themes | Chrome | Not verified | |

Procedures: tab through all interactive controls; verify focus ring visible; submit invalid Horse form; open/close dialogs and menus; navigate tables with keyboard; test with screen reader if available; zoom to 200%/400%; enable forced-colors.
EOF
echo done