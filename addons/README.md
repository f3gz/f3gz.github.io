# F3GZ Finder add-ons

Add-ons live in their own folder under `/addons/<add-on-id>/`. Each folder must contain a `manifest.json` and an `index.html` entry point.

## Register an add-on

1. Create `addons/<add-on-id>/manifest.json` and `index.html`.
2. Add its ID and manifest path to `addons/registry.json`.
3. Keep the ID lowercase and use letters, numbers, and hyphens.
4. Set the manifest `entry` to `index.html`. The Admin Panel reads the registry and manifest dynamically.
5. Add-on enable/install state is stored in Firestore at `siteSettings/addons`.

## Manifest format

```json
{
  "id": "example-addon",
  "name": "Example add-on",
  "description": "What the add-on does.",
  "version": "1.0.0",
  "category": "General",
  "entry": "index.html",
  "dependencies": []
}
```

## Runtime and security

The login showcase is loaded in a sandboxed same-origin iframe. Add-on pages should be self-contained and must not assume access to the parent page's JavaScript state. Do not put secrets in add-on files. The registry and manifest are public static files; Firestore rules must restrict changes to add-on settings to administrators. The Admin Panel validates IDs and manifest entry points before showing an add-on, but registry membership is not a substitute for reviewing code before publishing it.
