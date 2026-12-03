# Visual Reference: Event Management Dashboard (Dribbble, by Outcrowd)

Images: `reference/reference-1.jpg` and `reference/reference-2.jpg` (screenshots of the Dribbble shot). Use the images as the source of truth; this file describes them in words.

## What to copy
- **Overall feel:** modern SaaS dashboard, clean, airy, professional. Data-driven analytics with order management, discounts and tracking.
- **Background:** soft pastel gradient that blends from white into a tinted wash (reference uses lilac/pink). **Replace with white, light green and a hint of beige.**
- **Panels:** translucent, frosted white cards with large rounded corners and very subtle borders, floating over the gradient.
- **Navigation:** floating rounded pill bar at the top with a small logo on the left, tabs in the middle (Dashboard, Create Events, My Events, Orders), and notification and profile icons on the right. The active tab is a dark filled pill.
- **Overview screen:** greeting ("Hello, James!"), stat tiles (Sales, Tickets, Orders, Visits) with big numbers, then a **bar chart** with white bars and **one tall dark bar highlighted**, plus a side list of recent sales with avatars and a green "positive change" chip.
- **Create-event screen:** cover image upload box (drag and drop), event name field, date/time selectors, location, category chips (the selected chip is dark), rich text description, ticket list, publish date with Public/Private toggle.
- **Floating side cards:** ticket list card, filter popover (radio options and a dark "Show" button), seat/map modal, delete-confirmation dialog with Cancel and Confirm.
- **Profile screen:** avatar, name, email and phone, banking info block, password row, **Log out** and **Delete account** buttons.
- **Notifications panel:** list of items with a small icon, bold title, grey detail text and time, and a "Clear all" link.
- **Change Password modal:** current, new and confirm password fields, Cancel and Save buttons.
- **Toasts:** a Success toast (green check icon) and an Error toast (orange/red icon) as white rounded cards with a title and one line of detail.
- **Controls:** small refined type, dark primary buttons, pill chips, thin icons, generous spacing.

## Colour mapping for this project
| Reference | Use instead |
|---|---|
| Lilac/pink gradient | White to light green (`#E4F6EC`) with a beige hint (`#F5F0E6`) |
| Dark active pill and highlighted bar | Deep green `#0F3D2E` |
| Primary accent | Green `#1F8A5B` |
| Secondary chart colour | Light green `#A8E0C2` |
| Success toast | Green |
| Error toast | Red `#D64545` |

## Map to Vicson screens
- Dashboard screen -> **Overview** (visitors today/month, Enquire clicks, enquiries, visitors chart)
- My Events / Orders tables -> **Visitors** and **Enquiries** tables
- Notifications panel -> **Notifications**
- Profile and Change Password -> **Profile**
- Event creation form -> not needed
