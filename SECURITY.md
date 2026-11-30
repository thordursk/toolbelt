# Security policy

toolbelt is meant to run in development only, but a security problem in it can still matter, for example if it ends up in a production build by mistake.

## Reporting a vulnerability

Please don't open a public issue. Report it privately through GitHub instead: go to the repository's **Security** tab and choose **Report a vulnerability**.

Include what you found, how to reproduce it and what an attacker could do with it. You'll get a reply within a week. Once a fix is out, you'll be credited in the advisory unless you'd rather not be.

## Supported versions

Only the latest version of the registry, at https://toolbelt.doddi.dev, gets fixes. Since the code is copied into your project on install, update it by running the `shadcn add` command again.
