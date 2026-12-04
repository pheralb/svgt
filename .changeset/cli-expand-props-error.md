---
"@svgt/cli": minor
---

`--expand-props` now fails with frameworks that don't spread props (Vue, Angular and Web Components), like `--js` and `--export-type` already do. Before, it was silently ignored.

```bash
svgt icon.svg -f vue --expand-props none
# [svgt] error --expand-props has no effect with Vue.
```
