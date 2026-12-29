# The logos in `logos/`

They are from Amazon's own icon set, release of 2026-07-31, unchanged and under
Amazon's file names: <https://aws.amazon.com/architecture/icons/>. They are
Amazon's trademarks. Cloud City is not affiliated with Amazon.

- Amazon's page allows the icons in architecture diagrams, and in materials
  like whitepapers, presentations, data sheets and posters. It does not name
  websites, and Amazon's trademark guidelines
  (<https://aws.amazon.com/trademark-guidelines/>) are stricter about logos.
- So do not change them: no other colour, shape or proportions, nothing added,
  and room around them.
- `logos.json` says which file each service has. A service that Amazon has no
  icon for has its category's (`Arch-Category_…`), never another service's.
- To update them, take the new release from the first address, replace the
  files and run `pnpm --dir city test scripts/cards.test.ts`.
