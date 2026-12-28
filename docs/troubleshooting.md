# Troubleshooting

## Input is rejected

Check for `undefined`, functions, symbols, `BigInt`, `NaN`, `Infinity`, circular references, getter properties, or class instances.

## A scenario produces no cases

The scenario may have no compatible fields, or fields may be excluded or preserved.

## Generation is truncated

Increase `maxCases` only within your application's memory budget.

## Field not found

Use `inferSchema(input).fields` to inspect exact observed field paths.
