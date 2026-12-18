# Neo Draft Solutions Instagram cards

Card IDs run from NDSIG0001 to NDSIG1000. The production hostname plus the card ID is the permanent URL. All cards start unassigned.

An unassigned card opens an activation form. The customer enters a business name and Instagram profile or handle, then sends a prefilled WhatsApp message. The form does not assign a card. After approval, set the card's `destinationUrl` to its HTTPS Instagram profile and its `status` to `Active` in `public/redirects.json`. Keep private business details in the card register. To pause a card, set its status to `Disabled` and clear its destination.

Deploy the `public` directory with no build step. For Vercel, the included configuration enables extensionless routes. For Cloudflare Pages, select no framework, leave the build command blank, and set the output directory to `public`. Use a stable production hostname before creating or printing production QR images.
