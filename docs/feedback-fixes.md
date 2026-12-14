# Gift opening feedback fixes

The latest account and club implementation is preserved. These changes are not a deployment.

## Changes

The letter and ornament enter immediately without waiting for outgoing artwork to disappear. Entrance motion remains small and visible. The gift button reports progress, ignores repeat taps during navigation, and offers a retry if opening the tree fails. Short comments explain the purpose of first-party game and account modules. Generated integrations and UI library files are left untouched.

## Embedded preview diagnosis

Merry Shipmas showed the project URL with an extra www prefix. The tested public URL is https://santapost.lovable.app. Correct the event project URL and retest its iframe. Application code and the generated build headers inspected here contain no frame-blocking policy. This does not rule out hosting behavior or browser-specific restrictions. The original blank iframe has not been reproduced under controlled conditions, so it is not claimed fixed.

## Release

This change is based on the latest main branch, including unpublished account and club features. Publishing that branch may release those features too. To publish only these fixes, identify the exact currently deployed source commit and apply only the functional transition patch to a separate release branch. Confirm that Lovable can deploy that selected revision before changing the connected branch. Do not reset main or discard the account work.

## Validation

Run npm test and npm run build. The new interaction tests check immediate scene changes, progress feedback, duplicate clicks and retry behavior. Browser visual verification is still needed before publication.
