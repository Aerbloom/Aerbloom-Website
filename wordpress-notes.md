# WordPress compatibility notes

This package is not a native WordPress theme yet, but it is easy to convert.

## Best approach
Create a custom WordPress theme or child theme and split the static site like this:

- Header markup -> `header.php`
- Footer markup -> `footer.php`
- Homepage body -> `front-page.php`
- Flavor pages -> separate page templates or standard pages using reusable blocks
- CSS -> enqueue `styles.css`
- JS -> enqueue `script.js`
- Images -> upload to the WordPress media library or keep inside the theme assets folder

## What not to do
Do not paste the entire file set blindly into a single WordPress page builder block. It will be harder to manage and links between pages become messy.

## Good WordPress workflow
1. Install WordPress on hosting
2. Add a lightweight theme or create a child theme
3. Port this homepage and flavor pages into theme templates
4. Add a plugin for forms if needed
5. Later add WooCommerce only if you want direct selling from WordPress
