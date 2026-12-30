# AIX Registry — Public Surface

AIX Registry is the public publication surface for Aria Fani's engineering portfolio. It presents the material selected for public release as a static website, keeping the published view separate from the internal research and project registry.

**[Explore the live portfolio](https://sunaria.si/)**

## Publication architecture

The generated `gh-pages` branch receives the sanitized registry export. GitHub Pages serves that branch from its root. This separation keeps the public portfolio lightweight and allows the underlying registry to evolve independently.

## Verification

The repository's Pages configuration was checked on the reviewed revision; GitHub reported a built site, with branch-source publication from `gh-pages` and the canonical HTTPS address above. Repository changes and published site content remain distinct: the public surface should be updated through the registry's established publication workflow.

## Maintenance

Update the public registry export at its source; do not add private records directly to this publication repository. Keep the generated branch and the published portfolio in sync through the existing workflow.
