# Scenarios

The built-in names are `normal`, `null-values`, `empty-strings`, `empty-arrays`, `empty-objects`, `missing-fields`, `long-strings`, `short-strings`, `whitespace-strings`, `special-characters`, `unicode`, `zero-values`, `negative-numbers`, `large-numbers`, `decimal-numbers`, `numeric-boundaries`, `boolean-variations`, `invalid-types`, `duplicate-records`, `large-arrays`, `single-item-arrays`, `mixed-arrays`, `invalid-emails`, `invalid-dates`, `invalid-urls`, `enum-variations`, and `randomized`.

Categories are:

- `baseline`: synthetic happy-path data
- `edge-case`: boundary or unusual but compatible-looking data
- `invalid-stress`: deliberately incompatible or malformed data

Applications may intentionally reject `invalid-stress` cases.
